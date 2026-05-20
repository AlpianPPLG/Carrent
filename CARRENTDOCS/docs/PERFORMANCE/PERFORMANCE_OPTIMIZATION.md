# Performance Optimization - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## ⚡ Performance Goals

```
First Contentful Paint:  < 1.5s
Largest Contentful Paint: < 2.5s
Cumulative Layout Shift:  < 0.1
Time to Interactive:      < 3.5s
```

### Lighthouse Targets

- Performance: > 90
- Accessibility: > 90
- Best Practices: > 90
- SEO: > 90

---

## 🖼️ Image Optimization

### Use Next.js Image Component

```typescript
// ❌ Bad - HTML img
<img src="/vehicle.jpg" alt="Vehicle" />

// ✅ Good - Next.js Image
import Image from 'next/image';

<Image
  src="/vehicle.jpg"
  alt="Vehicle"
  width={800}
  height={600}
  priority  // For above-fold images
  placeholder="blur"
  blurDataURL="data:image/..."
/>
```

### Image Formats

```
JPEG: Photos (80% quality)
WebP: Photos with fallback
PNG: Graphics, icons
SVG: Icons, logos
```

### Responsive Images

```typescript
<Image
  src="/vehicle.jpg"
  alt="Vehicle"
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 800px"
  responsive
/>
```

---

## 🔄 Caching Strategy

### Browser Caching

```typescript
// next.config.js
module.exports = {
  headers: async () => {
    return [
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Cache-Control",
            value:
              "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};
```

### Redis Server-Side Caching

```typescript
// src/lib/cache.ts
import redis from "redis";

const client = redis.createClient();

export async function getCachedData(
  key: string,
  fn: () => Promise<any>,
  ttl = 3600,
) {
  const cached = await client.get(key);

  if (cached) {
    return JSON.parse(cached);
  }

  const data = await fn();
  await client.setex(key, ttl, JSON.stringify(data));

  return data;
}

// Usage
const vehicles = await getCachedData(
  "vehicles:list",
  () => prisma.vehicle.findMany(),
  3600,
);
```

---

## 📦 Code Splitting

### Route-Based Code Splitting

```typescript
// pages/vehicles.tsx
import dynamic from 'next/dynamic';

const VehicleList = dynamic(() => import('@/components/VehicleList'), {
  loading: () => <div>Loading...</div>,
});

export default function VehiclesPage() {
  return <VehicleList />;
}
```

### Component-Level Code Splitting

```typescript
// Lazy load modals, drawers, heavy components
const PaymentModal = dynamic(() => import("@/components/PaymentModal"), {
  loading: () => null,
});
```

---

## 🗜️ Bundle Size Optimization

### Analyze Bundle

```bash
npm install --save-dev @next/bundle-analyzer

# .env.local
ANALYZE=true npm run build
```

### Remove Unused Dependencies

```bash
npm audit
npm prune
```

### Tree Shake Unused Code

```typescript
// ❌ Imports everything
import * as lodash from "lodash";

// ✅ Import only what you need
import { debounce } from "lodash-es";
```

---

## ⏱️ API Response Optimization

### Pagination

```typescript
// Always paginate large results
export async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { page = 1, limit = 20 } = req.query;

  const data = await prisma.vehicle.findMany({
    skip: (page - 1) * limit,
    take: limit,
  });

  res.json({ data, page, limit });
}
```

### Field Selection

```typescript
// Return only needed fields
const users = await prisma.user.findMany({
  select: {
    id: true,
    name: true,
    email: true,
    // Don't return password, tokens, etc
  },
});
```

### Compression

```typescript
// Enable gzip compression
import compression from "compression";

app.use(compression());
```

---

## 🔍 Database Query Optimization

### N+1 Query Prevention

```typescript
// ❌ N+1 queries
const bookings = await prisma.booking.findMany();
for (const booking of bookings) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: booking.vehicleId },
  });
}

// ✅ Single query with relations
const bookings = await prisma.booking.findMany({
  include: { vehicle: true },
});
```

### Indexes

```prisma
// prisma/schema.prisma
model Vehicle {
  id String @id @default(cuid())
  name String
  type String
  ownerId String

  @@index([ownerId])  // Index foreign keys
  @@index([type])     // Index commonly filtered fields
}
```

---

## 📊 Monitoring

### Web Vitals Tracking

```typescript
// src/lib/web-vitals.ts
import { getCLS, getFID, getFCP, getLCP, getTTFB } from "web-vitals";

function sendMetric(metric: any) {
  // Send to analytics service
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

### Error Tracking

```typescript
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 0.1,
});
```

---

## ⚙️ Production Optimization

### Enable Compression

```bash
# Vercel automatically enables gzip
# Railway: Enable in config
# Docker: Use nginx with gzip
```

### CDN for Static Assets

```bash
# Use CloudFront or similar for:
# - Images
# - CSS/JS bundles
# - API responses (cacheable)
```

### Database Connection Pool

```typescript
// prisma/schema.prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

// .env.local
# Connection pooling
DATABASE_URL="mysql://user:pass@host/db?connection_limit=5"
```

---

## 📚 Related Documentation

- [CACHING_STRATEGY.md](CACHING_STRATEGY.md) - Advanced caching
- [SEO_GUIDE.md](SEO_GUIDE.md) - SEO optimization

---

**Performance is a feature! ⚡**
