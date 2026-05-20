# Load Testing & Performance Validation - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🎯 Load Testing Strategy

### Objectives

- Identify system capacity limits
- Validate performance under stress
- Find bottlenecks (DB, API, cache)
- Ensure SLA compliance under load

### Load Testing Pyramid

```
        Stress Testing (200%)
       /  \
      /    \
     / Soak /
    / Test  \
   /________\

    Load Testing (100%)
   /  \
  /    \
 / Smoke\
/  Test  \
/________\
```

---

## 🔧 Tools

### Apache JMeter (Free)

```bash
# Installation
brew install jmeter

# Run test
jmeter -n -t test_plan.jmx -l results.jtl
```

### k6 (Modern, JavaScript)

```bash
# Installation
brew install k6

# Run test
k6 run script.js
```

### Gatling (Scala-based)

```bash
# Installation
brew install gatling

# Run test
gatling.sh -s package.ClassName
```

---

## 🚀 Load Test Scripts

### k6 Script - Smoke Test

```javascript
// smoke-test.js
import http from "k6/http";
import { check } from "k6";

export let options = {
  stages: [
    { duration: "30s", target: 10 }, // Ramp up
    { duration: "1m", target: 10 }, // Stay
    { duration: "30s", target: 0 }, // Ramp down
  ],
  thresholds: {
    http_req_duration: ["p(95)<500", "p(99)<1000"],
    http_req_failed: ["rate<0.1"],
  },
};

export default function () {
  // Search vehicles
  let res = http.get("http://localhost:3000/api/vehicles");
  check(res, {
    "status is 200": (r) => r.status === 200,
    "response time < 500ms": (r) => r.timings.duration < 500,
  });

  sleep(1);
}
```

### k6 Script - Load Test

```javascript
// load-test.js
import http from "k6/http";
import { check, group } from "k6";
import { Rate, Trend } from "k6/metrics";

// Custom metrics
const searchDuration = new Trend("search_duration");
const bookingRate = new Rate("booking_success");

export let options = {
  stages: [
    { duration: "2m", target: 50 }, // Ramp up
    { duration: "5m", target: 50 }, // Peak
    { duration: "2m", target: 100 }, // Ramp to more users
    { duration: "5m", target: 100 }, // Peak again
    { duration: "2m", target: 0 }, // Ramp down
  ],
  thresholds: {
    "http_req_duration{staticAsset:yes}": ["p(95)<1000", "p(99)<2000"],
    "http_req_duration{staticAsset:no}": ["p(95)<500", "p(99)<1000"],
    http_req_failed: ["rate<0.1"],
    search_duration: ["avg<1000", "p(95)<2000"],
    booking_success: ["rate>0.9"],
  },
};

export default function () {
  // Search vehicles
  group("Search Vehicles", () => {
    let res = http.get("http://localhost:3000/api/vehicles", {
      tags: { staticAsset: "no" },
    });
    searchDuration.add(res.timings.duration);
    check(res, {
      "status is 200": (r) => r.status === 200,
    });
  });

  sleep(1);

  // Create booking
  group("Create Booking", () => {
    let payload = JSON.stringify({
      vehicleId: "vehicle-123",
      pickupDate: "2024-03-01",
      dropoffDate: "2024-03-05",
    });

    let params = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${__ENV.TOKEN}`,
      },
      tags: { staticAsset: "no" },
    };

    let res = http.post("http://localhost:3000/api/bookings", payload, params);

    bookingRate.add(res.status === 201);
    check(res, {
      "status is 201": (r) => r.status === 201,
    });
  });

  sleep(1);
}
```

### k6 Script - Stress Test

```javascript
// stress-test.js
import http from "k6/http";
import { check } from "k6";

export let options = {
  stages: [
    { duration: "5m", target: 50 },
    { duration: "5m", target: 100 },
    { duration: "5m", target: 150 }, // Beyond expected capacity
    { duration: "5m", target: 200 }, // Way beyond
    { duration: "5m", target: 0 }, // Cool down
  ],
  thresholds: {
    http_req_failed: ["rate<0.5"], // Relaxed threshold
  },
};

export default function () {
  let res = http.get("http://localhost:3000/api/vehicles");
  check(res, {
    "status is 200": (r) => r.status === 200,
  });
}
```

---

## 🧪 Running Load Tests

### Smoke Test (Baseline)

```bash
# Run smoke test
k6 run smoke-test.js

# Output
# Running tests/smoke-test.js...
#
# ✓ 300 passed (4.5s)
# ✗ 5 failed (2%)
#
# http_reqs.........................: 305 avg=45ms min=5ms max=234ms
# http_req_duration..................: avg=120ms p(95)=450ms p(99)=890ms
# http_req_failed....................: 1.64%
```

### Load Test (Real Scenario)

```bash
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}' | jq -r '.token')

k6 run \
  -e TOKEN=$TOKEN \
  load-test.js
```

### Stress Test (Identify Limits)

```bash
k6 run stress-test.js --out json=results.json
```

---

## 📊 Analyzing Results

### k6 Output Interpretation

```
✓ checks.........................: 99.5% ✓ 1991 ✗ 10
✓ data_received..................: 1.2 MB
✓ data_sent......................: 430 KB
✓ http_req_blocked...............: avg=5.2ms
✓ http_req_connecting............: avg=3.1ms
✓ http_req_duration..............: avg=125ms p(95)=450ms p(99)=890ms
✓ http_req_failed................: 0.5%
✓ http_req_receiving.............: avg=10ms
✓ http_req_sending...............: avg=2ms
✓ http_req_waiting...............: avg=111ms
✓ http_reqs.......................: 2001 avg=100.05/sec
✓ iteration_duration.............: avg=2.1s
✓ iterations.....................: 1000
✓ vus............................: 50
```

**Key Metrics:**

- `http_req_duration`: Response time (target: p95 < 500ms)
- `http_req_failed`: Error rate (target: < 0.1%)
- `http_reqs`: Throughput (target: 100+ req/sec)
- `vus`: Virtual users (concurrent users)

### Performance Baselines

| Metric              | Acceptable  | Warning    | Critical |
| ------------------- | ----------- | ---------- | -------- |
| Response Time (p95) | < 500ms     | 500-1000ms | > 1000ms |
| Error Rate          | < 0.1%      | 0.1-1%     | > 1%     |
| Throughput          | > 100 req/s | 50-100     | < 50     |
| Memory              | < 70%       | 70-85%     | > 85%    |
| CPU                 | < 70%       | 70-85%     | > 85%    |

---

## 🔍 Bottleneck Analysis

### Identifying Database Bottlenecks

```sql
-- Slow queries
SELECT * FROM mysql.slow_query_log LIMIT 10;

-- Query execution plan
EXPLAIN SELECT * FROM bookings
WHERE pickupDate >= '2024-03-01'
AND pickupDate <= '2024-03-31';

-- Missing indexes
SELECT * FROM information_schema.statistics
WHERE TABLE_NAME = 'bookings';
```

### Identifying API Bottlenecks

```bash
# Profile API endpoints
npm install --save-dev clinic

clinic doctor -- node server.js
clinic bubbleprof -- node server.js
clinic flame -- node server.js
```

### Identifying Cache Issues

```typescript
// Monitor cache hits/misses
import redis from "redis";

const client = redis.createClient();

client.on("hit", () => cacheHits++);
client.on("miss", () => cacheMisses++);

const hitRate = (cacheHits / (cacheHits + cacheMisses)) * 100;
console.log(`Cache hit rate: ${hitRate}%`);
```

---

## ⚙️ Performance Optimization

### Database Optimization

```sql
-- Add indexes for common queries
ALTER TABLE bookings ADD INDEX idx_customerId (customerId);
ALTER TABLE bookings ADD INDEX idx_vehicleId (vehicleId);
ALTER TABLE bookings ADD INDEX idx_pickupDate (pickupDate);

-- Use connection pooling
SET @@global.max_connections = 1000;
SET @@global.wait_timeout = 600;
```

### API Optimization

```typescript
// Add caching
import redis from "redis";

const client = redis.createClient();

export async function getCachedVehicles(page: number) {
  const cacheKey = `vehicles:${page}`;

  // Check cache
  const cached = await client.get(cacheKey);
  if (cached) return JSON.parse(cached);

  // Fetch from DB
  const vehicles = await prisma.vehicle.findMany({
    skip: (page - 1) * 20,
    take: 20,
  });

  // Store in cache (5 min TTL)
  await client.setex(cacheKey, 300, JSON.stringify(vehicles));

  return vehicles;
}

// Add pagination
export async function getBookingsPage(page: number = 1, limit: number = 20) {
  const skip = (page - 1) * limit;
  return prisma.booking.findMany({
    skip,
    take: limit,
  });
}
```

### Frontend Optimization

```typescript
// Code splitting
const AdminDashboard = dynamic(
  () => import('@/components/AdminDashboard'),
  { loading: () => <LoadingSpinner /> }
);

// Image optimization
import Image from 'next/image';

<Image
  src="/vehicle.jpg"
  width={300}
  height={200}
  priority
/>

// Static generation
export async function getStaticProps() {
  const vehicles = await getVehicles();
  return {
    props: { vehicles },
    revalidate: 3600, // Revalidate every hour
  };
}
```

---

## 📈 Scalability Testing

### Gradual Load Increase

```javascript
export let options = {
  stages: [
    { duration: "1m", target: 10 }, // 10 users
    { duration: "1m", target: 50 }, // 50 users
    { duration: "1m", target: 100 }, // 100 users
    { duration: "1m", target: 500 }, // 500 users
    { duration: "1m", target: 1000 }, // 1000 users
    { duration: "5m", target: 1000 }, // Stay at peak
    { duration: "1m", target: 0 }, // Cool down
  ],
};
```

### Soak Testing (Long Duration)

```javascript
export let options = {
  stages: [
    { duration: "5m", target: 100 }, // Ramp up
    { duration: "4h", target: 100 }, // Soak test
    { duration: "5m", target: 0 }, // Cool down
  ],
};
```

---

## 📋 Load Test Checklist

- [ ] Define performance targets (SLA)
- [ ] Create test scenarios (smoke, load, stress)
- [ ] Establish baseline metrics
- [ ] Run tests regularly (weekly/before releases)
- [ ] Document results and findings
- [ ] Fix identified bottlenecks
- [ ] Retest after optimizations
- [ ] Monitor production performance
- [ ] Alert on SLA violations

---

## 📚 Related Documentation

- [PERFORMANCE_OPTIMIZATION.md](../PERFORMANCE/PERFORMANCE_OPTIMIZATION.md)
- [MONITORING.md](MONITORING.md)
- [TESTING_STRATEGY.md](../TESTING/TESTING_STRATEGY.md)

---

**Load test before launch! 🚀**
