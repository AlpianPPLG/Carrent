# Database Scaling Strategy - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📈 Scaling Phases

### Phase 1: Single Database (MVP - 10K Users)

```
┌─────────────┐
│   API       │
└──────┬──────┘
       │
┌──────▼──────────┐
│  MySQL Single   │
│  Instance       │
└─────────────────┘
```

**Setup:**

- Single MySQL instance
- 20GB storage
- Daily backups
- Connection pool: 20

**Capacity:**

- 10K concurrent users
- 100 req/sec
- Simple queries (< 50ms)

---

### Phase 2: Read Replicas (Growth - 100K Users)

```
┌─────────────┐
│   API       │
└──────┬──────┘
       │
  ┌────┴─────────┐
  │               │
┌─▼────┐    ┌────▼─┐
│Write  │    │Read  │
│Master │───▶│Slave │
└───────┘    └──────┘
```

**Setup:**

```sql
-- Enable binary logging on master
SET GLOBAL binlog_format = 'ROW';

-- Create slave user
CREATE USER 'slave'@'%' IDENTIFIED BY 'password';
GRANT REPLICATION SLAVE ON *.* TO 'slave'@'%';

-- Configure slave
CHANGE MASTER TO
  MASTER_HOST='master-ip',
  MASTER_USER='slave',
  MASTER_PASSWORD='password',
  MASTER_LOG_FILE='mysql-bin.000001',
  MASTER_LOG_POS=154;

START SLAVE;
```

**Read/Write Split:**

```typescript
// src/lib/database.ts
export async function query(sql, params, isRead = false) {
  const db = isRead ? readConnection : writeConnection;
  return db.query(sql, params);
}

// Usage
const vehicles = await query(
  "SELECT * FROM vehicles WHERE status = ?",
  ["ACTIVE"],
  true, // Read replica
);

await query(
  "UPDATE vehicles SET status = ? WHERE id = ?",
  ["INACTIVE", vehicleId],
  false, // Write to master
);
```

**Capacity:**

- 100K concurrent users
- 500 req/sec
- Read queries distributed

---

### Phase 3: Sharding (Scale - 1M+ Users)

```
┌──────────┐
│   API    │
└────┬─────┘
     │
  ┌──┼──┐
  │  │  │
┌─▼─┐│┌─▼─┐
│DB1││DB2 │
│   ││    │
└───┘└────┘
Shard by: User ID
```

**Sharding Strategy:**

```typescript
// Shard key: user ID
function getShardId(userId: string): number {
  return parseInt(userId) % NUM_SHARDS; // 0-9
}

// Connect to shard
function getConnection(userId: string) {
  const shardId = getShardId(userId);
  return connections[shardId];
}

// Query shard
async function getBooking(userId: string, bookingId: string) {
  const db = getConnection(userId);
  return db.query("SELECT * FROM bookings WHERE id = ? AND customerId = ?", [
    bookingId,
    userId,
  ]);
}
```

**Challenges:**

- ❌ Cross-shard queries (joins)
- ❌ Rebalancing when adding shards
- ❌ Hotspots (popular users)

**Solutions:**

- ✅ Keep related data together
- ✅ Plan shard count upfront (2^n)
- ✅ Monitor per-shard load

---

## 💾 Caching Architecture

### L1: Application Cache (Memory)

```typescript
import NodeCache from "node-cache";

const cache = new NodeCache({ stdTTL: 300 }); // 5 min

export async function getCachedVehicle(id: string) {
  const cached = cache.get(`vehicle:${id}`);
  if (cached) return cached;

  const vehicle = await db.query("SELECT * FROM vehicles WHERE id = ?", [id]);
  cache.set(`vehicle:${id}`, vehicle);
  return vehicle;
}
```

### L2: Redis Cache

```typescript
import redis from "redis";

const client = redis.createClient();

export async function getCachedVehicles(page: number) {
  const key = `vehicles:page:${page}`;

  // Check Redis
  const cached = await client.get(key);
  if (cached) return JSON.parse(cached);

  // Fetch from DB
  const vehicles = await db.query("SELECT * FROM vehicles LIMIT ? OFFSET ?", [
    20,
    (page - 1) * 20,
  ]);

  // Store in Redis (1 hour TTL)
  await client.setex(key, 3600, JSON.stringify(vehicles));
  return vehicles;
}
```

### L3: CDN Cache

```typescript
// pages/api/vehicles/[id].ts
export default async function handler(req, res) {
  // Cache in CDN for 1 hour
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=3600");

  const vehicle = await getVehicle(req.query.id);
  res.json(vehicle);
}
```

---

## 🗂️ Denormalization Strategy

### Before Denormalization

```sql
SELECT
  b.id, b.pickupDate, b.dropoffDate,
  v.brand, v.model, v.image,
  r.rating, r.comment,
  u.name
FROM bookings b
JOIN vehicles v ON b.vehicleId = v.id
LEFT JOIN reviews r ON b.id = r.bookingId
JOIN users u ON b.customerId = u.id
WHERE b.customerId = ?
```

**Issues:**

- ❌ Multiple joins
- ❌ Slow with large datasets
- ❌ Index complexity

### After Denormalization

```sql
CREATE TABLE booking_denorm (
  id VARCHAR(36) PRIMARY KEY,
  customerId VARCHAR(36),
  pickupDate DATE,
  dropoffDate DATE,
  vehicleBrand VARCHAR(100),
  vehicleModel VARCHAR(100),
  vehicleImage VARCHAR(255),
  reviewRating INT,
  reviewComment TEXT,
  customerName VARCHAR(100),

  INDEX (customerId)
);

SELECT * FROM booking_denorm WHERE customerId = ?
```

**Benefits:**

- ✅ Single table scan
- ✅ Much faster
- ✅ Simple index

**Trade-off:**

- ❌ Data duplication
- ❌ Need to update denormalized data
- ❌ Consistency challenges

---

## 📊 Partitioning

### Time-Based Partitioning

```sql
ALTER TABLE bookings
PARTITION BY RANGE (YEAR(createdAt)) (
  PARTITION p2023 VALUES LESS THAN (2024),
  PARTITION p2024 VALUES LESS THAN (2025),
  PARTITION p2025 VALUES LESS THAN (2026),
  PARTITION pmax VALUES LESS THAN MAXVALUE
);

-- Archive old data
ALTER TABLE bookings_2023 ENGINE = ARCHIVE;
```

### Benefits

- ✅ Faster queries (scan subset)
- ✅ Easier archival
- ✅ Better index performance

---

## 🔄 Data Synchronization

### Event-Based Sync

```typescript
// Create booking in master
const booking = await createBooking(data);

// Publish event
await redis.publish("booking.created", JSON.stringify(booking));

// Subscribers sync to replica
redis.subscribe("booking.created", async (message) => {
  const booking = JSON.parse(message);
  await replicaDb.query("INSERT INTO bookings VALUES ?", booking);
});
```

---

## 🚀 Deployment Architecture

### Multi-Region Setup

```
┌──────────────────────────────────────┐
│   User Traffic                       │
└─────────────┬──────────────────────┬─┘
              │                      │
         ┌────▼────┐            ┌───▼────┐
         │ Asia    │            │ US     │
         │ Region  │            │ Region │
         ├─────────┤            ├────────┤
         │ MySQL   │            │ MySQL  │
         │ Master  │◀───sync───▶│ Master │
         └─────────┘            └────────┘
```

**Setup with AWS:**

```bash
# Primary region (ap-southeast-1)
aws rds create-db-instance \
  --db-instance-identifier carrent-primary \
  --engine mysql \
  --multi-az

# Secondary region (us-east-1)
aws dms create-replication-task \
  --replication-instance-arn arn:aws:dms:... \
  --source-endpoint-arn arn-primary \
  --target-endpoint-arn arn-secondary
```

---

## 📈 Monitoring Scaling

```typescript
// Monitor database metrics
setInterval(async () => {
  const metrics = await db.query(`
    SELECT 
      COUNT(*) as connections,
      MAX(time) as slowest_query
    FROM INFORMATION_SCHEMA.PROCESSLIST
  `);

  // Alert if approaching limits
  if (metrics.connections > 90) {
    alert("High connection count");
  }
}, 60000);
```

---

## 🎯 Scaling Checklist

- [ ] Monitor baseline metrics (queries/sec, response time)
- [ ] Identify bottlenecks (app, database, network)
- [ ] Add database monitoring (slow query log, explain plan)
- [ ] Implement caching layer (Redis)
- [ ] Enable read replicas
- [ ] Add connection pooling
- [ ] Implement query optimization
- [ ] Consider sharding for extreme scale
- [ ] Set up automated backups
- [ ] Test disaster recovery

---

## 📚 Related Documentation

- [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md)
- [DATABASE_ENHANCEMENT_PLAN.md](DATABASE_ENHANCEMENT_PLAN.md)
- [MONITORING.md](../DEPLOYMENT/MONITORING.md)
- [PERFORMANCE_TIPS.md](../PERFORMANCE/PERFORMANCE_TIPS.md)

---

**Scale with confidence! 📈**
