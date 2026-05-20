# Database Enhancement Plan - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📊 Current Schema Overview

**Tables**: 8 core tables
**Relationships**: Complex many-to-many relationships
**Indexes**: Strategic indexing for performance

---

## 🚀 Scaling Strategy

### Phase 1: Current (MVP)

```
Storage: < 10GB
Transactions: < 100/sec
Users: < 100,000
```

### Phase 2: Growth (Months 6-12)

```
Storage: 10-50GB
Transactions: 100-500/sec
Users: 100,000 - 1,000,000
```

### Phase 3: Scale (Year 2+)

```
Storage: 50GB+
Transactions: 500+/sec
Users: 1M+ users
```

---

## 🔧 Optimization Strategies

### 1. Indexing Strategy

**Primary Indexes**:

```sql
-- User lookups
CREATE INDEX idx_users_email ON users(email);

-- Booking queries
CREATE INDEX idx_bookings_customer ON bookings(customerId);
CREATE INDEX idx_bookings_vehicle ON bookings(vehicleId);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_dates ON bookings(pickupDate, dropoffDate);

-- Search optimization
CREATE INDEX idx_vehicles_type ON vehicles(type);
CREATE INDEX idx_vehicles_status ON vehicles(status);
```

**Composite Indexes**:

```sql
-- Common queries
CREATE INDEX idx_bookings_customer_status ON bookings(customerId, status);
CREATE INDEX idx_vehicles_owner_status ON vehicles(ownerId, status);
```

### 2. Partitioning

**Time-based Partitioning** (for large tables):

```sql
ALTER TABLE bookings PARTITION BY RANGE (YEAR(createdAt)) (
  PARTITION p2024 VALUES LESS THAN (2025),
  PARTITION p2025 VALUES LESS THAN (2026),
  PARTITION p2026 VALUES LESS THAN (2027),
  PARTITION future VALUES LESS THAN MAXVALUE
);
```

### 3. Archiving

**Old Data Strategy**:

```
- Keep last 2 years in hot storage
- Archive older data to separate database
- Keep reference IDs for lookups
```

---

## 💾 Caching Strategy

### Redis Cache Layers

**1. Session Cache**

```
Key: session:{token}
TTL: 1 hour
Value: User session data
```

**2. User Profile Cache**

```
Key: user:{userId}
TTL: 24 hours
Value: User profile info
```

**3. Vehicle Cache**

```
Key: vehicle:{vehicleId}
TTL: 1 hour
Value: Vehicle details + reviews
```

**4. Booking Availability Cache**

```
Key: availability:{vehicleId}:{date}
TTL: 15 minutes
Value: Available/booked status
```

### Cache Invalidation

```typescript
// When vehicle is updated
async function updateVehicle(vehicleId: string, data: VehicleUpdate) {
  // Update database
  const vehicle = await db.vehicle.update({...});

  // Invalidate related caches
  await redis.del(`vehicle:${vehicleId}`);
  await redis.del(`availability:${vehicleId}:*`); // Clear all dates

  return vehicle;
}
```

---

## 📈 Query Optimization

### N+1 Query Prevention

**Problem Query**:

```typescript
// ❌ N+1: Makes N+1 queries
const bookings = await db.booking.findMany();
for (const booking of bookings) {
  booking.vehicle = await db.vehicle.findUnique({...});
}
```

**Optimized Query**:

```typescript
// ✅ Single query with include
const bookings = await db.booking.findMany({
  include: {
    vehicle: true,
    customer: true,
    owner: true,
  },
});
```

### Query Complexity Analysis

```typescript
// Measure query time
const startTime = Date.now();
const result = await db.booking.findMany({...});
const duration = Date.now() - startTime;

if (duration > 1000) {
  console.warn(`Slow query (${duration}ms):`, query);
}
```

---

## 🔍 Monitoring & Analytics

### Query Performance Monitoring

```sql
-- Enable slow query log
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2; -- 2 seconds

-- View slow queries
SHOW VARIABLES LIKE 'slow_query%';
```

### Key Metrics to Monitor

```
- Query execution time
- Rows examined vs returned
- Cache hit ratio
- Connection count
- Table lock wait time
- Replication lag
```

---

## 🔄 Backup & Recovery

### Backup Strategy

```
Daily backup: 11 PM UTC
Retention: 30 days
Full backup: Weekly (Sunday)
Incremental: Daily
```

### Backup Methods

```bash
# Full backup
mysqldump -u user -p --all-databases > backup.sql

# With Percona XtraBackup (for large databases)
xtrabackup --backup --target-dir=/backup/
```

### Recovery Procedure

```bash
# From backup
mysql -u user -p < backup.sql

# Or with XtraBackup
xtrabackup --copy-back --target-dir=/backup/
```

---

## 🔐 Connection Pooling

### Connection Pool Configuration

```typescript
// Prisma connection pooling
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

// Pool size: CPU cores * 2 + 1
// For 4-core server: 9 connections
```

### Connection Limits

```
Max connections: 100
Max idle time: 5 minutes
Connection timeout: 30 seconds
```

---

## 📊 Data Growth Projections

### Storage Estimation

```
Per booking: ~500 bytes
Per review: ~1000 bytes
Per image: ~2MB

Estimated growth:
Month 1: 100MB
Month 6: 500MB
Year 1: 2GB
Year 2: 10GB+
```

### Scaling Timeline

```
0-6 months: Single MySQL server
6-12 months: Read replicas
12+ months: Multi-region, sharding
```

---

## 🛠️ Migration Tools

### Schema Migration

```bash
# Using Prisma
npx prisma migrate dev --name add_column

# Generate migration
npx prisma generate

# Apply migrations
npx prisma migrate deploy
```

### Data Migration Example

```sql
-- Add new column
ALTER TABLE bookings ADD COLUMN newField VARCHAR(100);

-- Migrate data (in batches for large tables)
UPDATE bookings SET newField = oldField WHERE id > 0 AND id <= 10000;
UPDATE bookings SET newField = oldField WHERE id > 10000 AND id <= 20000;

-- Drop old column
ALTER TABLE bookings DROP COLUMN oldField;
```

---

## 🚀 Horizontal Scaling

### Database Sharding

**Shard by User ID**:

```
User 1-1M → DB 1
User 1M-2M → DB 2
User 2M+ → DB 3
```

**Shard Key**: userId
**Shard Count**: Start with 3, expand as needed

### Replication

```
Master-Master Replication:
- 2 primary databases
- Automatic failover
- Read from secondary
- Write to primary

Master-Slave Replication:
- 1 primary (write)
- N read replicas
- Async replication
```

---

## 🔍 Query Examples

### Optimized Booking Search

```typescript
// Search with all optimizations
const bookings = await db.booking.findMany({
  where: {
    pickupDate: { gte: startDate, lte: endDate },
    status: "CONFIRMED",
    vehicle: {
      type: "SUV",
      status: "ACTIVE",
    },
  },
  include: {
    vehicle: true,
    customer: true,
  },
  orderBy: { pickupDate: "asc" },
  take: 20,
  skip: 0,
});
```

### Aggregation Query

```typescript
// Get booking statistics
const stats = await db.booking.groupBy({
  by: ["status"],
  _count: true,
  _sum: { totalPrice: true },
  _avg: { totalPrice: true },
});

// Result:
// [
//   { status: 'COMPLETED', _count: 150, _sum: 75000000, _avg: 500000 }
// ]
```

---

## 📚 Related Documentation

- [ERD.md](../BACKEND/ERD.md) - Database schema
- [DATABASE_SETUP.md](../BACKEND/DATABASE_SETUP.md) - Setup guide
- [PERFORMANCE_OPTIMIZATION.md](../PERFORMANCE/PERFORMANCE_OPTIMIZATION.md)

---

**Scale with confidence! 📈**
