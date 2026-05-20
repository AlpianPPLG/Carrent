# API Versioning & Deprecation Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📌 Versioning Strategy

### URI Versioning (Recommended for CARRENT)

```
GET /api/v1/vehicles
GET /api/v2/vehicles        // New version
POST /api/v1/bookings
```

**Advantages:**

- ✅ Clear in URL
- ✅ Easy caching
- ✅ Explicit versioning

**Disadvantages:**

- ❌ URL duplication
- ❌ Multiple endpoints to maintain

### Header Versioning

```
GET /api/vehicles
X-API-Version: 1
X-API-Version: 2            // New version
```

### Semantic Versioning

```
v1.0.0 (MAJOR.MINOR.PATCH)
v1.1.0 - New feature, backward compatible
v1.1.1 - Bug fix, backward compatible
v2.0.0 - Breaking change, new version
```

---

## 🏗️ API v1 Structure

### Resources

```
Vehicles:
  GET    /api/v1/vehicles              - List all
  POST   /api/v1/vehicles              - Create
  GET    /api/v1/vehicles/:id          - Get one
  PUT    /api/v1/vehicles/:id          - Update
  DELETE /api/v1/vehicles/:id          - Delete

Bookings:
  GET    /api/v1/bookings              - List
  POST   /api/v1/bookings              - Create
  GET    /api/v1/bookings/:id          - Get one
  PUT    /api/v1/bookings/:id          - Cancel/Confirm
  DELETE /api/v1/bookings/:id          - Delete

Payments:
  POST   /api/v1/payments/checkout     - Initiate payment
  POST   /api/v1/payments/verify       - Verify payment
  GET    /api/v1/payments/:id          - Get payment

Reviews:
  POST   /api/v1/reviews               - Create review
  GET    /api/v1/reviews/vehicle/:id   - Get vehicle reviews
```

---

## 🆕 API v2 Enhancements

### New Features

```
// BEFORE (v1)
GET /api/v1/vehicles
Response:
{
  "id": "123",
  "brand": "Toyota",
  "model": "Fortuner",
  "status": "ACTIVE"
}

// AFTER (v2)
GET /api/v2/vehicles
Response:
{
  "id": "123",
  "brand": "Toyota",
  "model": "Fortuner",
  "status": "ACTIVE",
  "availability": {
    "availableDates": ["2024-03-01", "2024-03-02"],
    "occupancyRate": 0.65,
    "nextAvailable": "2024-03-01"
  }
}
```

### New Endpoints

```
// Batch operations
POST /api/v2/vehicles/batch-update
DELETE /api/v2/bookings/batch-cancel

// Advanced search
POST /api/v2/vehicles/search
{
  "brand": "Toyota",
  "priceRange": [300000, 500000],
  "features": ["AC", "GPS"],
  "location": {
    "lat": -6.2088,
    "lng": 106.8456,
    "radius": 5
  }
}

// Analytics
GET /api/v2/analytics/bookings/trend
GET /api/v2/analytics/revenue/summary
```

---

## 🔄 Migration Path

### Step 1: Release v2 (Parallel)

```typescript
// pages/api/v1/vehicles.ts
export default async function handler(req, res) {
  const vehicles = await getVehiclesV1();
  res.json(vehicles);
}

// pages/api/v2/vehicles.ts
export default async function handler(req, res) {
  const vehicles = await getVehiclesV2();
  res.json(vehicles);
}
```

### Step 2: Sunset Timeline

```
v1 Sunset Timeline:
- Month 1: Announce v1 deprecation (blog, docs)
- Month 2-3: Set to "maintenance mode" (bug fixes only)
- Month 4-6: Set "sunset date" header
- Month 6: Disable v1, redirect to v2
```

### Step 3: Deprecation Headers

```typescript
// Add deprecation headers
export function addDeprecationHeaders(res, version: string) {
  res.setHeader("Deprecation", "true");
  res.setHeader(
    "Sunset",
    new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toUTCString(),
  );
  res.setHeader(
    "Link",
    '<https://docs.carrent.com/api/v2>; rel="successor-version"',
  );

  if (version === "v1") {
    res.setHeader("X-API-Warn", "v1 API deprecated, use v2 instead");
  }
}
```

---

## 📢 Client Migration Guide

### Breaking Changes Documentation

```markdown
# v1 to v2 Migration Guide

## Breaking Changes

### 1. Vehicle Response Format

BEFORE:
{
"id": "123",
"dailyPrice": 500000
}

AFTER:
{
"id": "123",
"pricing": {
"daily": 500000,
"weekly": 2800000,
"monthly": 10000000
}
}

### 2. Booking Status Values

BEFORE:
"status": "PENDING", "APPROVED", "COMPLETED"

AFTER:
"status": "PENDING_PAYMENT", "CONFIRMED", "ACTIVE", "COMPLETED"

### 3. Removed Endpoints

- DELETE /api/v1/reviews/:id (use PUT to mark as hidden)
```

### Migration Example

```typescript
// Before (v1)
async function getVehicle(id: string) {
  const response = await fetch(`/api/v1/vehicles/${id}`);
  const vehicle = await response.json();
  return {
    id: vehicle.id,
    dailyPrice: vehicle.dailyPrice,
  };
}

// After (v2)
async function getVehicle(id: string) {
  const response = await fetch(`/api/v2/vehicles/${id}`);
  const vehicle = await response.json();
  return {
    id: vehicle.id,
    dailyPrice: vehicle.pricing.daily, // Nested now
  };
}
```

---

## 🔀 Request Routing

### Automatic Routing Based on Client

```typescript
// middleware/apiVersion.ts
export function detectApiVersion(req: NextApiRequest): string {
  const url = req.url || "";

  // URL-based
  if (url.includes("/api/v2")) return "v2";
  if (url.includes("/api/v1")) return "v1";

  // Header-based
  const headerVersion = req.headers["x-api-version"];
  if (headerVersion) return `v${headerVersion}`;

  // Default
  return "v1";
}

// pages/api/vehicles.ts
export default async function handler(req, res) {
  const version = detectApiVersion(req);

  if (version === "v2") {
    return handleV2(req, res);
  }

  return handleV1(req, res);
}
```

---

## 📊 Monitoring Version Usage

### Track API Version Usage

```typescript
// middleware/versionTracking.ts
export function trackVersionUsage(req: NextApiRequest) {
  const version = detectApiVersion(req);

  metrics.increment("api_calls", {
    version,
    endpoint: req.url,
    method: req.method,
  });

  // Alert if v1 usage high
  if (version === "v1" && v1Usage > 0.9) {
    logger.warn("v1 API still heavily used, review migration");
  }
}
```

### Dashboard Example

```
API Version Usage
┌─────┬───────────┬─────────┐
│ Version │ Usage % │ Trend   │
├─────┼───────────┼─────────┤
│ v1  │ 45%       │ ↓ (declining) │
│ v2  │ 55%       │ ↑ (growing)   │
└─────┴───────────┴─────────┘

v1 Users Remaining:
- mobile-app (iOS, v1.2.1)
- legacy-admin-panel
- partner-dashboard (old version)
```

---

## ⚠️ Backward Compatibility

### Maintaining Both Versions

```typescript
// src/services/vehicleService.ts
export class VehicleService {
  // Shared business logic
  static async getVehicles(filters: VehicleFilter) {
    return prisma.vehicle.findMany({
      where: buildWhereClause(filters),
    });
  }

  // Version-specific formatting
  static formatForV1(vehicle: Vehicle) {
    return {
      id: vehicle.id,
      dailyPrice: vehicle.pricing.daily,
    };
  }

  static formatForV2(vehicle: Vehicle) {
    return {
      id: vehicle.id,
      pricing: {
        daily: vehicle.pricing.daily,
        weekly: vehicle.pricing.weekly,
        monthly: vehicle.pricing.monthly,
      },
      availability: vehicle.availability,
    };
  }
}

// Usage in endpoints
export async function handleGetVehicles(req, res, version) {
  const vehicles = await VehicleService.getVehicles(req.query);

  const formatted =
    version === "v2"
      ? vehicles.map(VehicleService.formatForV2)
      : vehicles.map(VehicleService.formatForV1);

  res.json(formatted);
}
```

---

## 🧪 Testing Version Differences

```typescript
describe("API Versioning", () => {
  it("should return v1 format", async () => {
    const res = await request(app).get("/api/v1/vehicles/123");

    expect(res.body).toHaveProperty("dailyPrice");
    expect(res.body).not.toHaveProperty("pricing");
  });

  it("should return v2 format", async () => {
    const res = await request(app).get("/api/v2/vehicles/123");

    expect(res.body).toHaveProperty("pricing");
    expect(res.body.pricing).toHaveProperty("daily");
    expect(res.body.pricing).toHaveProperty("weekly");
  });

  it("should handle version negotiation", async () => {
    const res = await request(app)
      .get("/api/vehicles/123")
      .set("X-API-Version", "2");

    expect(res.body).toHaveProperty("pricing");
  });
});
```

---

## 📈 Version Lifecycle

### Support Matrix

| Version | Status      | Support Until | Security Fixes |
| ------- | ----------- | ------------- | -------------- |
| v0.x    | EOL         | 2023-12-31    | ❌             |
| v1.0    | Maintenance | 2024-12-31    | ✅ Only        |
| v1.1+   | Maintenance | 2024-12-31    | ✅ Only        |
| v2.0+   | Current     | TBD           | ✅ Full        |
| v3.0    | Beta        | TBD           | ✅ Full        |

---

## 📚 Related Documentation

- [API_SPECIFICATION.md](../BACKEND/API_SPECIFICATION.md)
- [CODING_STANDARDS.md](../DEVELOPMENT/CODING_STANDARDS.md)
- [DEPLOYMENT_STRATEGY.md](DEPLOYMENT_STRATEGY.md)

---

**Version carefully, deprecate gracefully! 🔄**
