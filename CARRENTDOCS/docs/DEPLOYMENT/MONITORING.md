# Monitoring & Observability Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📊 Observability Stack

### Three Pillars

| Pillar      | Tool                    | Purpose                |
| ----------- | ----------------------- | ---------------------- |
| **Logs**    | Papertrail / CloudWatch | Application events     |
| **Metrics** | Prometheus / DataDog    | Performance indicators |
| **Traces**  | Jaeger / New Relic      | Request flow tracking  |

---

## 📝 Logging Setup

### Winston Logger Configuration

```typescript
// src/lib/logger.ts
import winston from "winston";

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  defaultMeta: { service: "carrent-api" },
  transports: [
    // Console output
    new winston.transports.Console({
      format: winston.format.simple(),
    }),

    // All logs
    new winston.transports.File({ filename: "logs/combined.log" }),

    // Error logs only
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
  ],
});

export default logger;
```

### API Logging Middleware

```typescript
// src/middleware/logging.ts
import logger from "@/lib/logger";

export function loggingMiddleware(
  req: NextApiRequest,
  res: NextApiResponse,
  next: NextFunction,
) {
  const start = Date.now();

  // Log request
  logger.info({
    event: "REQUEST_RECEIVED",
    method: req.method,
    path: req.url,
    ip: req.socket.remoteAddress,
    userId: req.user?.id,
  });

  // Log response
  const originalSend = res.send;
  res.send = function (data) {
    const duration = Date.now() - start;
    logger.info({
      event: "RESPONSE_SENT",
      method: req.method,
      path: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      userId: req.user?.id,
    });

    return originalSend.call(this, data);
  };

  next();
}
```

### Structured Logging Examples

```typescript
// Log booking creation
logger.info({
  event: "BOOKING_CREATED",
  bookingId: booking.id,
  customerId: booking.customerId,
  vehicleId: booking.vehicleId,
  pickupDate: booking.pickupDate,
  totalPrice: booking.totalPrice,
  status: "PENDING_PAYMENT",
  metadata: {
    source: "api",
    version: "1.0",
  },
});

// Log payment success
logger.info({
  event: "PAYMENT_SUCCESS",
  bookingId: booking.id,
  amount: payment.amount,
  gateway: "midtrans",
  transactionId: payment.transactionId,
});

// Log error with stack
logger.error({
  event: "DATABASE_ERROR",
  error: error.message,
  stack: error.stack,
  query: "SELECT * FROM bookings",
  duration: 5000,
});
```

---

## 📈 Metrics & Monitoring

### Key Metrics

#### Business Metrics

```
- Total bookings (daily/weekly/monthly)
- Revenue (daily/weekly/monthly)
- Average booking value
- Customer acquisition cost
- Booking completion rate
```

#### Technical Metrics

```
- API response time (p50, p95, p99)
- Error rate
- Database query time
- Server CPU/Memory usage
- Request throughput (req/sec)
```

#### User Experience Metrics

```
- Page load time
- Time to interactive (TTI)
- Cumulative Layout Shift (CLS)
- First Contentful Paint (FCP)
```

### Prometheus Setup

```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: "carrent-api"
    static_configs:
      - targets: ["localhost:3000"]

  - job_name: "node-exporter"
    static_configs:
      - targets: ["localhost:9100"]

  - job_name: "mysql"
    static_configs:
      - targets: ["localhost:3306"]
```

### Metric Collection Code

```typescript
// src/lib/metrics.ts
import client from "prom-client";

// Counter: Total requests
export const httpRequestTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total HTTP requests",
  labelNames: ["method", "route", "status"],
});

// Histogram: Request duration
export const httpRequestDuration = new client.Histogram({
  name: "http_request_duration_ms",
  help: "HTTP request duration in ms",
  labelNames: ["method", "route"],
  buckets: [100, 500, 1000, 2000, 5000],
});

// Gauge: Active connections
export const activeConnections = new client.Gauge({
  name: "active_db_connections",
  help: "Active database connections",
});

// Track metrics in middleware
export function metricsMiddleware(req, res, next) {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    httpRequestTotal.labels(req.method, req.route?.path, res.statusCode).inc();
    httpRequestDuration.labels(req.method, req.route?.path).observe(duration);
  });

  next();
}
```

---

## 🚨 Alerting

### Alert Rules

```yaml
# alerts.yml
groups:
  - name: carrent_alerts
    rules:
      # High error rate
      - alert: HighErrorRate
        expr: |
          rate(http_requests_total{status=~"5.."}[5m]) > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate detected"
          description: "Error rate is {{ $value | humanizePercentage }}"

      # Slow API response
      - alert: SlowAPIResponse
        expr: |
          histogram_quantile(0.95, http_request_duration_ms) > 1000
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "Slow API response detected"
          description: "P95 response time is {{ $value }}ms"

      # High database connections
      - alert: HighDBConnections
        expr: active_db_connections > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High database connection count"
          description: "{{ $value }} connections active"

      # Database down
      - alert: DatabaseDown
        expr: up{job="mysql"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Database is down"
```

---

## 🔍 Error Tracking with Sentry

### Setup

```bash
npm install @sentry/nextjs
```

### Configuration

```typescript
// next.config.js
const withSentry = require("@sentry/nextjs").withSentry;

module.exports = withSentry(
  {
    // Next.js config
  },
  {
    org: "carrent-org",
    project: "carrent-api",
    authToken: process.env.SENTRY_AUTH_TOKEN,
    silent: true,
  },
);
```

### Error Capturing

```typescript
// pages/api/bookings/[id].ts
import * as Sentry from "@sentry/nextjs";

export default async function handler(req, res) {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.query.id },
    });

    res.status(200).json(booking);
  } catch (error) {
    // Capture error in Sentry
    Sentry.captureException(error, {
      tags: {
        endpoint: "/api/bookings/[id]",
        method: req.method,
      },
      extra: {
        bookingId: req.query.id,
      },
    });

    res.status(500).json({ error: "Internal Server Error" });
  }
}
```

---

## ⏱️ Performance Monitoring

### Core Web Vitals

```typescript
// pages/_app.tsx
import { getCLS, getFID, getFCP, getLCP, getTTFB } from "web-vitals";

function sendMetric(metric) {
  fetch("/api/metrics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: metric.name,
      value: metric.value,
      id: metric.id,
    }),
  });
}

getCLS(sendMetric);
getFID(sendMetric);
getFCP(sendMetric);
getLCP(sendMetric);
getTTFB(sendMetric);
```

### API Performance Tracking

```typescript
// src/lib/performance.ts
export async function trackPerformance(name: string, fn: () => Promise<any>) {
  const start = performance.now();
  try {
    const result = await fn();
    const duration = performance.now() - start;

    logger.info({
      event: "PERFORMANCE",
      name,
      duration,
      status: "success",
    });

    return result;
  } catch (error) {
    const duration = performance.now() - start;
    logger.error({
      event: "PERFORMANCE",
      name,
      duration,
      status: "error",
      error: error.message,
    });
    throw error;
  }
}

// Usage
export async function getBooking(id: string) {
  return trackPerformance("getBooking", async () => {
    return prisma.booking.findUnique({ where: { id } });
  });
}
```

---

## 📊 Dashboards

### Grafana Dashboard

```json
{
  "dashboard": {
    "title": "CARRENT Overview",
    "panels": [
      {
        "title": "Requests per Second",
        "targets": [
          {
            "expr": "rate(http_requests_total[1m])"
          }
        ]
      },
      {
        "title": "Error Rate",
        "targets": [
          {
            "expr": "rate(http_requests_total{status=~'5..'}[5m])"
          }
        ]
      },
      {
        "title": "Response Time (P95)",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, http_request_duration_ms)"
          }
        ]
      },
      {
        "title": "Database Connections",
        "targets": [
          {
            "expr": "active_db_connections"
          }
        ]
      }
    ]
  }
}
```

---

## 🔗 Health Checks

### Liveness Endpoint

```typescript
// pages/api/health/live.ts
export default async function handler(req, res) {
  // Basic liveness check
  res.status(200).json({
    status: "alive",
    timestamp: new Date().toISOString(),
  });
}
```

### Readiness Endpoint

```typescript
// pages/api/health/ready.ts
export default async function handler(req, res) {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;

    // Check cache connection
    await redis.ping();

    res.status(200).json({
      status: "ready",
      database: "ok",
      cache: "ok",
    });
  } catch (error) {
    res.status(503).json({
      status: "not ready",
      error: error.message,
    });
  }
}
```

---

## 🎯 SLA & Monitoring Targets

| Metric              | Target  | Alert    |
| ------------------- | ------- | -------- |
| Uptime              | 99.9%   | < 99.8%  |
| Error Rate          | < 0.1%  | > 0.5%   |
| Response Time (P95) | < 500ms | > 1000ms |
| Database Response   | < 50ms  | > 200ms  |

---

## 📚 Related Documentation

- [DEPLOYMENT_STRATEGY.md](DEPLOYMENT_STRATEGY.md)
- [SECURITY_GUIDELINES.md](../SECURITY/SECURITY_GUIDELINES.md)
- [TROUBLESHOOTING.md](../DEVELOPMENT/TROUBLESHOOTING.md)

---

**Monitor like a hawk! 🔍**
