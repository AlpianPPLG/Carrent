# System Architecture - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Status**: Planning

---

## 🎯 Overview

CARRENT adalah platform rental mobil online yang menghubungkan customers (penyewa) dengan fleet owners (pemilik armada). Sistem didesain dengan arsitektur modular yang scalable untuk mendukung pertumbuhan bisnis.

---

## 📐 High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                 Client (Browser / Mobile)               │
└────────────────────┬────────────────────────────────────┘
                     │ HTTPS
                     ▼
┌─────────────────────────────────────────────────────────┐
│          Next.js Frontend Server (SSR/Static)           │
├─────────────────────────────────────────────────────────┤
│  React Components │ State (Context) │ UI Components     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│         Next.js API Routes (Backend Server)             │
├─────────────────────────────────────────────────────────┤
│  /api/auth │ /api/vehicles │ /api/bookings │ /api/...  │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
┌──────────────────────┐   ┌──────────────────────┐
│  Business Logic      │   │  Data Access Layer   │
│  (Services)          │   │  (Prisma ORM)        │
└──────────────────────┘   └──────────────────────┘
        │                         │
        └────────────┬────────────┘
                     │
                     ▼
        ┌────────────────────────────┐
        │   MySQL Database           │
        │  - Users, Vehicles         │
        │  - Bookings, Payments      │
        │  - Reviews, Analytics      │
        └────────────────────────────┘

External Services:
├── Google Maps API (GPS Tracking)
├── Payment Gateway (Midtrans/Xendit)
├── Email Service (SendGrid/etc)
└── SMS Service (Twilio/etc)
```

---

## 🏢 Architecture Layers

### 1. **Presentation Layer** (Frontend)

- Next.js React Components
- User Interface
- State Management (Context API)
- API Communication

### 2. **API Layer** (Backend Routes)

- REST API Endpoints
- Request Validation
- Authentication & Authorization
- Response Formatting

### 3. **Business Logic Layer**

- Core application logic
- Business rules enforcement
- Data transformation
- Service orchestration

### 4. **Data Access Layer**

- Prisma ORM
- Database queries
- Transaction management
- Query optimization

### 5. **Database Layer**

- MySQL database
- Tables & relationships
- Indexes & constraints
- Data persistence

---

## 🏗️ Modular Architecture

```
Modules:
├── Authentication Module
│   ├── Register
│   ├── Login
│   ├── JWT verification
│   └── Role-based access
│
├── Vehicle Module
│   ├── Vehicle CRUD
│   ├── Image management
│   ├── Availability tracking
│   └── Pricing management
│
├── Booking Module
│   ├── Create booking
│   ├── Status tracking
│   ├── Cancellation
│   └── Booking history
│
├── Payment Module
│   ├── Payment processing
│   ├── Invoice generation
│   ├── Refund handling
│   └── Payment history
│
├── User Module
│   ├── Profile management
│   ├── Document upload
│   ├── Notifications
│   └── Activity log
│
├── GPS Module (Future)
│   ├── Real-time tracking
│   ├── Geofencing
│   └── Route optimization
│
└── Insurance Module (Future)
    ├── Package management
    ├── Claims processing
    └── Coverage tracking
```

---

## 📡 Data Flow

### Typical Request Flow

```
1. User Action (Click, Submit, etc)
   ▼
2. Frontend Component State Update
   ▼
3. API Call (Fetch / Axios)
   ▼
4. Next.js API Route Handler
   ▼
5. Authentication Check
   ▼
6. Authorization Check
   ▼
7. Input Validation
   ▼
8. Business Logic Execution
   ▼
9. Database Query via Prisma
   ▼
10. Data Processing
    ▼
11. Response Formatting
    ▼
12. Send Response to Client
    ▼
13. Update Frontend State
    ▼
14. Re-render UI
```

---

## 🔐 Security Architecture

```
┌─────────────────────────────────────┐
│      Authentication Layer           │
├─────────────────────────────────────┤
│ - JWT Token Validation              │
│ - Password Hashing (bcryptjs)       │
│ - Session Management                │
└─────────────────────────────────────┘
           ▼
┌─────────────────────────────────────┐
│      Authorization Layer            │
├─────────────────────────────────────┤
│ - Role-Based Access Control         │
│ - Permission Checking               │
│ - Resource Ownership Verification   │
└─────────────────────────────────────┘
           ▼
┌─────────────────────────────────────┐
│      Validation Layer               │
├─────────────────────────────────────┤
│ - Input Validation (Zod)            │
│ - Data Type Checking                │
│ - Business Rule Validation          │
└─────────────────────────────────────┘
           ▼
┌─────────────────────────────────────┐
│      Business Logic Layer           │
├─────────────────────────────────────┤
│ - Safe Operations                   │
│ - Data Integrity                    │
│ - Transaction Management            │
└─────────────────────────────────────┘
```

---

## 👥 User Roles & Access

```
┌──────────────────────────────────────────────────────┐
│            Multi-Role Architecture                   │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────┐  │
│  │   Customer   │  │ Fleet Owner  │  │  Admin   │  │
│  │   (User)     │  │   (Partner)  │  │          │  │
│  └──────────────┘  └──────────────┘  └──────────┘  │
│        │                  │                │         │
│        ▼                  ▼                ▼         │
│   - Browse              - Manage        - Manage    │
│   - Book                - Pricing       - All       │
│   - Pay                 - Track         - Analytics │
│   - Review              - Earnings      - Settings  │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Strategy

### Development

- **Database**: MySQL
- **Connection**: Local / Docker
- **ORM**: Prisma

### Production

- **Database**: MySQL (AWS RDS / DigitalOcean)
- **Backup**: Automated daily backups
- **Replication**: Read replicas for scaling
- **Monitoring**: Performance metrics

### Design Principles

- ✅ Normalization (reduce redundancy)
- ✅ Indexing (optimize queries)
- ✅ Foreign keys (maintain relationships)
- ✅ Soft deletes (data retention)
- ✅ Timestamps (audit trail)

---

## 🚀 Scalability Considerations

### Horizontal Scaling

```
Multiple Next.js Instances
    ▼
Load Balancer (Nginx / Cloud Load Balancer)
    ▼
Database Connection Pool
    ▼
MySQL Primary + Read Replicas
```

### Caching Strategy

- Frontend: Browser cache + Local storage
- API: Redis caching (future)
- Database: Query result caching

### CDN & Static Assets

- Images: CloudFront / Cloudflare
- CSS/JS: Bundled & minified
- Video (future): Video streaming CDN

---

## 📊 Technology Stack Justification

| Technology    | Why                             | Alternative     | Status    |
| ------------- | ------------------------------- | --------------- | --------- |
| Next.js 14    | SSR + API routes + File routing | Express + React | ✅ Chosen |
| TypeScript    | Type safety                     | JavaScript      | ✅ Chosen |
| Tailwind CSS  | Rapid UI development            | Bootstrap       | ✅ Chosen |
| React Context | Simple state management         | Redux           | ✅ Chosen |
| Prisma        | Type-safe ORM                   | Sequelize       | ✅ Chosen |
| MySQL         | ACID compliance                 | PostgreSQL      | ✅ Chosen |
| JWT           | Stateless auth                  | Sessions        | ✅ Chosen |

---

## 🔄 Integration Points

### Internal Integrations

- Frontend ↔ API Routes
- API Routes ↔ Database
- API Routes ↔ Services

### External Integrations

- Google Maps API (GPS tracking)
- Midtrans API (Payments)
- SendGrid (Email)
- Twilio (SMS)

---

## ⚡ Performance Optimization

### Frontend

- Code splitting
- Image optimization
- Lazy loading
- CSS/JS minification

### Backend

- Database indexing
- Query optimization
- Connection pooling
- Response caching

### Infrastructure

- CDN for static assets
- Compression (gzip)
- HTTP/2
- Server-side rendering

---

## 🧪 Testing Architecture

```
Unit Tests          (Jest, 60% coverage)
    ▼
Integration Tests   (Supertest, 30% coverage)
    ▼
E2E Tests          (Playwright, 10% coverage)
    ▼
Manual Testing     (QA team)
    ▼
Staging Deployment (User acceptance testing)
    ▼
Production Deployment
```

---

## 🌐 Deployment Architecture

### Development

```
Local Machine
├── Next.js Dev Server (localhost:3000)
├── MySQL Local
└── .env.local
```

### Staging

```
Railway / Vercel
├── Next.js Staging
├── MySQL Staging
└── Test data
```

### Production

```
Cloud Provider (AWS / Railway)
├── Multiple Next.js Instances
├── Load Balancer
├── MySQL Primary + Replicas
└── CloudFront CDN
```

---

## 🔐 Security Layers

1. **Network Layer**: HTTPS / SSL-TLS
2. **Application Layer**: Input validation, Rate limiting
3. **Authentication**: JWT tokens, Password hashing
4. **Authorization**: Role-based access control
5. **Database Layer**: SQL injection prevention
6. **Data**: Encryption at rest & in transit

---

## 📈 Monitoring & Analytics

### Application Monitoring

- Error tracking (Sentry)
- Performance monitoring (DataDog)
- Uptime monitoring (StatusPage)

### Business Analytics

- User behavior tracking
- Conversion tracking
- Revenue analytics

---

## 🔮 Future Architecture Enhancements

### Phase 2

- Redis caching layer
- Message queue (RabbitMQ)
- Microservices (for specific domains)

### Phase 3

- Real-time notifications (WebSocket)
- Streaming services (GPS, video)
- Machine learning (recommendations)

### Phase 4

- Multi-region deployment
- Kubernetes orchestration
- Advanced analytics

---

## 📚 Related Documentation

- [BACKEND/BACKEND_ARCHITECTURE.md](BACKEND/BACKEND_ARCHITECTURE.md) - Detailed backend
- [FRONTEND/FRONTEND_ARCHITECTURE.md](FRONTEND/FRONTEND_ARCHITECTURE.md) - Detailed frontend
- [DEPLOYMENT/DEPLOYMENT_STRATEGY.md](DEPLOYMENT/DEPLOYMENT_STRATEGY.md) - Deployment
- [SECURITY/SECURITY_GUIDELINES.md](SECURITY/SECURITY_GUIDELINES.md) - Security

---

**Next**: Read [PRD.md](PRD.md) for product requirements or [BACKEND/BACKEND_ARCHITECTURE.md](BACKEND/BACKEND_ARCHITECTURE.md) for deeper details.
