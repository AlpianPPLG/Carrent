# Performance Tips & Optimization - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🚀 Quick Wins (Easy Optimizations)

### 1. Enable Compression

```typescript
// next.config.js
module.exports = {
  compress: true, // GZIP compression
};
```

### 2. Image Optimization

```typescript
// components/VehicleCard.tsx
import Image from 'next/image';

// Before: Heavy image
<img src="/vehicle.jpg" />

// After: Optimized
<Image
  src="/vehicle.jpg"
  width={300}
  height={200}
  quality={75}
  placeholder="blur"
  blurDataURL="/blur.jpg"
/>
```

### 3. Code Splitting

```typescript
// Automatic with Next.js
import dynamic from 'next/dynamic';

const AdminPanel = dynamic(
  () => import('@/components/AdminPanel'),
  { loading: () => <div>Loading...</div> }
);
```

### 4. Database Query Optimization

```typescript
// Before: N+1 queries
const bookings = await prisma.booking.findMany();
for (const booking of bookings) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: booking.vehicleId },
  });
}

// After: Single query
const bookings = await prisma.booking.findMany({
  include: { vehicle: true }, // Join related data
});
```

### 5. API Response Caching

```typescript
// pages/api/vehicles.ts
export default async function handler(req, res) {
  // Cache for 1 hour
  res.setHeader("Cache-Control", "max-age=3600, s-maxage=3600");

  const vehicles = await getVehicles();
  res.json(vehicles);
}
```

---

## 🗄️ Database Optimization

### Indexing Strategy

```sql
-- Add indexes for frequently queried columns
ALTER TABLE bookings ADD INDEX idx_customerId (customerId);
ALTER TABLE bookings ADD INDEX idx_vehicleId (vehicleId);
ALTER TABLE bookings ADD INDEX idx_pickupDate (pickupDate);
ALTER TABLE reviews ADD INDEX idx_vehicleId (vehicleId);

-- Composite index for common filters
ALTER TABLE bookings ADD INDEX idx_vehicle_date
  (vehicleId, pickupDate, dropoffDate);

-- Check index usage
SELECT * FROM mysql.innodb_index_stats;
```

### Query Optimization

```typescript
// Before: Fetching all data
const bookings = await prisma.booking.findMany();

// After: Pagination + filtering + selection
const bookings = await prisma.booking.findMany({
  where: {
    status: "CONFIRMED",
    createdAt: {
      gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
    },
  },
  select: {
    id: true,
    totalPrice: true,
    createdAt: true,
    vehicle: { select: { brand: true, model: true } },
  },
  skip: (page - 1) * pageSize,
  take: pageSize,
});
```

### Connection Pooling

```env
# .env
DATABASE_URL="mysql://user:password@localhost:3306/carrent?connectionLimit=20"
```

### Query Timeouts

```typescript
// pages/api/bookings.ts
const bookings = await prisma.booking.findMany({
  where: { status: "CONFIRMED" },
  timeout: 5000, // 5 second timeout
});
```

---

## 💾 Caching Strategies

### In-Memory Cache (Redis)

```typescript
// src/lib/redis.ts
import redis from "redis";

const client = redis.createClient({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
});

export async function getCachedVehicles(page: number) {
  const key = `vehicles:${page}`;

  // Check cache
  const cached = await client.get(key);
  if (cached) return JSON.parse(cached);

  // Fetch from DB
  const vehicles = await prisma.vehicle.findMany({
    skip: (page - 1) * 20,
    take: 20,
  });

  // Store in cache (5 min TTL)
  await client.setex(key, 300, JSON.stringify(vehicles));
  return vehicles;
}
```

### API Response Cache

```typescript
// pages/api/vehicles/[id].ts
import { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  // Cache in browser for 10 minutes
  res.setHeader("Cache-Control", "max-age=600");

  // Cache on CDN for 1 hour
  res.setHeader("s-maxage=3600");

  const vehicle = await prisma.vehicle.findUnique({
    where: { id: req.query.id as string },
  });

  res.json(vehicle);
}
```

### Browser Cache

```typescript
// next.config.js
module.exports = {
  onDemandEntries: {
    maxInactiveAge: 60 * 1000,
    pagesBufferLength: 5,
  },
};
```

---

## 🔄 Background Processing

### Job Queue with Bull

```bash
npm install bull redis
```

### Setup

```typescript
// src/queue/emailQueue.ts
import Bull from "bull";
import { sendEmail } from "@/lib/sendgrid";

const emailQueue = new Bull("email", {
  redis: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
  },
});

// Process jobs
emailQueue.process(async (job) => {
  await sendEmail(job.data);
});

// Handle completed
emailQueue.on("completed", (job) => {
  console.log(`Email sent to ${job.data.to}`);
});

export { emailQueue };
```

### Usage

```typescript
// Send email asynchronously
import { emailQueue } from "@/queue/emailQueue";

await emailQueue.add(
  {
    to: user.email,
    subject: "Welcome",
    html: "<h1>Welcome!</h1>",
  },
  { delay: 5000, attempts: 3, backoff: "exponential" },
);
```

---

## 📊 API Performance

### Rate Limiting

```bash
npm install express-rate-limit
```

### Implementation

```typescript
// src/middleware/rateLimit.ts
import rateLimit from "express-rate-limit";

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  message: "Too many requests",
  standardHeaders: true,
  legacyHeaders: false,
});
```

### Usage

```typescript
// pages/api/bookings.ts
import { apiLimiter } from "@/middleware/rateLimit";

export default async function handler(req, res) {
  // Apply rate limit
  await new Promise((resolve, reject) => {
    apiLimiter(req as any, res as any, (result: any) => {
      if (result instanceof Error) reject(result);
      resolve(result);
    });
  });

  // ... handler logic
}
```

---

## 🎯 Frontend Performance

### Bundle Size Analysis

```bash
npm install --save-dev webpack-bundle-analyzer
npm run build -- --analyze
```

### Code Splitting

```typescript
// components/Heavy.tsx - Only load when needed
import dynamic from 'next/dynamic';

const HeavyComponent = dynamic(
  () => import('./HeavyComponent'),
  { loading: () => <LoadingSpinner /> }
);
```

### Lazy Loading

```typescript
// components/VehicleList.tsx
import { useInView } from 'react-intersection-observer';

export function VehicleItem({ vehicle }) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <div ref={ref}>
      {inView && <Image src={vehicle.image} />}
    </div>
  );
}
```

---

## 🔍 Monitoring & Profiling

### Performance Metrics

```typescript
// pages/_app.tsx
import { getCLS, getFID, getFCP, getLCP, getTTFB } from "web-vitals";

function sendMetric(metric) {
  fetch("/api/metrics", {
    method: "POST",
    body: JSON.stringify(metric),
  });
}

getCLS(sendMetric);
getFID(sendMetric);
getFCP(sendMetric);
getLCP(sendMetric);
getTTFB(sendMetric);
```

### API Performance Logging

```typescript
// middleware/performanceLogging.ts
export function performanceLogging(req, res, next) {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;

    // Log slow requests
    if (duration > 1000) {
      logger.warn({
        event: "SLOW_API_REQUEST",
        method: req.method,
        path: req.path,
        duration,
      });
    }
  });

  next();
}
```

---

## ⚡ Scaling Checklist

### When response time degrades:

- [ ] Check database query performance
- [ ] Review slow query logs
- [ ] Check index usage
- [ ] Enable query caching
- [ ] Add Redis caching layer
- [ ] Increase database connection pool
- [ ] Scale to multiple server instances

### When CPU spikes:

- [ ] Profile with clinic.js
- [ ] Check for infinite loops
- [ ] Review CPU-intensive operations
- [ ] Move to worker threads
- [ ] Use background job queues
- [ ] Scale horizontally

### When memory usage high:

- [ ] Check for memory leaks
- [ ] Review data structures
- [ ] Implement pagination
- [ ] Use streaming for large responses
- [ ] Enable garbage collection profiling
- [ ] Reduce cache TTL

---

## 🎓 Performance Targets

| Metric                  | Target  | Warning    | Critical |
| ----------------------- | ------- | ---------- | -------- |
| API Response Time (p95) | < 500ms | 500-1000ms | > 1000ms |
| Database Query Time     | < 50ms  | 50-200ms   | > 200ms  |
| Page Load Time          | < 2s    | 2-4s       | > 4s     |
| First Contentful Paint  | < 1.8s  | 1.8-3s     | > 3s     |
| Error Rate              | < 0.1%  | 0.1-1%     | > 1%     |
| CPU Usage               | < 50%   | 50-70%     | > 70%    |
| Memory Usage            | < 60%   | 60-80%     | > 80%    |

---

## 📚 Related Documentation

- [LOAD_TESTING.md](../TESTING/LOAD_TESTING.md)
- [MONITORING.md](MONITORING.md)
- [BACKEND_ARCHITECTURE.md](../BACKEND/BACKEND_ARCHITECTURE.md)

---

**Performance = User satisfaction! ⚡**
