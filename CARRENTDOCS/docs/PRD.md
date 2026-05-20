# Product Requirements Document (PRD) - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Status**: Planning
**Target Market**: Indonesia

---

## 1. Executive Summary

CARRENT adalah platform digital rental mobil yang menghubungkan customers (individu/grup yang ingin menyewa mobil) dengan fleet owners (pemilik armada mobil). Platform ini menyediakan pengalaman seamless untuk:

- **Customers**: Mencari, booking, dan menyewa mobil dengan mudah
- **Fleet Owners**: Mengelola armada dan menghasilkan revenue
- **Admins**: Mengelola platform dan memastikan kualitas layanan

Platform ini menyelesaikan masalah:

- ❌ Proses sewa mobil yang rumit dan lama
- ❌ Keterbatasan pilihan kendaraan
- ❌ Kurangnya transparansi harga
- ❌ Proses pembayaran yang tidak aman

---

## 2. Objectives

### Business Objectives

1. **Generate Revenue**: Commission dari setiap booking
2. **Scale Quickly**: Reach 10,000+ bookings per bulan dalam 6 bulan
3. **Build Trust**: Menjadi platform rental mobil #1 di Indonesia
4. **Profitability**: Break-even dalam 12 bulan

### User Objectives

**Customers**:

- Mudah menemukan mobil yang sesuai
- Booking proses yang cepat (<5 menit)
- Harga kompetitif & transparent
- Customer support responsif

**Fleet Owners**:

- Mudah list dan manage mobil
- Real-time booking notifications
- Transparent earning tracking
- Scalable business opportunity

**Admins**:

- Oversee semua aspek platform
- Quality control & dispute resolution
- Revenue analytics & reporting
- User management

---

## 3. Target Users & Personas

### Primary User Personas

#### Persona 1: Budi (Customer) - 35 tahun

- **Background**: Travel blogger, sering perjalanan
- **Goals**: Sewa mobil berkualitas dengan harga terjangkau
- **Pain Points**: Proses booking rumit, kualitas mobil tidak konsisten
- **Solution Fit**: Easy booking, transparent reviews, varied options

#### Persona 2: Siti (Fleet Owner) - 42 tahun

- **Background**: Pemilik small travel agency, punya 5 mobil
- **Goals**: Passive income dari mobil yang dimiliki
- **Pain Points**: Mencari customers, collecting payment risky
- **Solution Fit**: Built-in marketplace, safe payment, analytics

#### Persona 3: Ahmad (Admin) - 28 tahun

- **Background**: Operations manager
- **Goals**: Ensure platform quality, resolve issues
- **Pain Points**: Manual processes, data silos
- **Solution Fit**: Centralized dashboard, automated workflows

---

## 4. Core Features & Status

### Phase 1: MVP (Must Have)

| #   | Feature                            | Priority | Target Date |
| --- | ---------------------------------- | -------- | ----------- |
| 1   | User Registration & Authentication | P0       | W3          |
| 2   | Vehicle Listing & Browse           | P0       | W4          |
| 3   | Booking System                     | P0       | W5          |
| 4   | Payment Processing                 | P0       | W6          |
| 5   | Order Confirmation & Status        | P0       | W6          |
| 6   | Customer Dashboard                 | P1       | W7          |
| 7   | Fleet Owner Dashboard              | P1       | W7          |
| 8   | Admin Dashboard                    | P1       | W7          |
| 9   | Notifications System               | P1       | W8          |
| 10  | Review & Rating System             | P1       | W8          |

### Phase 2: Growth (Nice to Have)

| #   | Feature                | Priority |
| --- | ---------------------- | -------- |
| 1   | GPS Real-time Tracking | P2       |
| 2   | Insurance Add-ons      | P2       |
| 3   | Driver Hiring Service  | P2       |
| 4   | Advanced Analytics     | P2       |
| 5   | Referral Program       | P3       |

### Phase 3: Scale (Future)

| #   | Feature                     | Priority |
| --- | --------------------------- | -------- |
| 1   | Marketplace for Accessories | P3       |
| 2   | Corporate Accounts          | P3       |
| 3   | Subscription Plans          | P3       |
| 4   | AI-based Recommendations    | P3       |

---

## 5. User Roles & Permissions

### Customer Role

```
Permissions:
├── Browse vehicles
├── Search & filter
├── View vehicle details & reviews
├── Create booking
├── Make payment
├── Manage bookings
├── Track vehicle (GPS - future)
├── Rate & review
├── View profile
└── Manage preferences
```

### Fleet Owner Role

```
Permissions:
├── Register vehicles
├── Manage vehicle inventory
├── Set pricing
├── Accept/Reject bookings
├── Track earnings
├── View bookings
├── Manage documents
├── View analytics
├── Customer communication (future)
└── Insurance management (future)
```

### Admin Role

```
Permissions:
├── Manage all users
├── Manage all vehicles
├── Manage all bookings
├── Moderate reviews
├── View platform analytics
├── Manage categories
├── Handle disputes
├── Generate reports
├── Manage insurance packages
└── System settings
```

---

## 6. User Stories

### Customer User Stories

**US-1**: "As a customer, I want to search for available vehicles so I can find options for my trip"

- Acceptance Criteria:
  - [ ] Can search by date, location, vehicle type
  - [ ] See real-time availability
  - [ ] See price and vehicle details
  - [ ] See customer reviews

**US-2**: "As a customer, I want to book a vehicle in <5 minutes so I can save time"

- Acceptance Criteria:
  - [ ] Simple booking form
  - [ ] Pre-filled information
  - [ ] Instant confirmation
  - [ ] Email receipt

**US-3**: "As a customer, I want multiple payment options so I can choose what's convenient"

- Acceptance Criteria:
  - [ ] Credit card payment
  - [ ] Bank transfer
  - [ ] E-wallet (GoPay, OVO, DANA)
  - [ ] Payment confirmation

### Fleet Owner User Stories

**US-4**: "As a fleet owner, I want to list my vehicles so customers can find them"

- Acceptance Criteria:
  - [ ] Add vehicle with photos
  - [ ] Set pricing rules
  - [ ] Manage availability calendar
  - [ ] See confirmation

**US-5**: "As a fleet owner, I want real-time booking notifications so I can respond quickly"

- Acceptance Criteria:
  - [ ] In-app notification
  - [ ] Email notification
  - [ ] SMS notification (future)
  - [ ] Click to view booking

**US-6**: "As a fleet owner, I want to track earnings so I can understand my revenue"

- Acceptance Criteria:
  - [ ] See total earnings
  - [ ] View by period (daily, monthly)
  - [ ] Breakdown by vehicle
  - [ ] Export reports

---

## 7. Non-Functional Requirements

### Performance

- **Page Load Time**: < 3 seconds
- **API Response Time**: < 200ms for 95% requests
- **Database Query Time**: < 100ms for typical queries
- **Uptime**: 99.9% availability

### Scalability

- **Concurrent Users**: Support 10,000+ concurrent users
- **Bookings/Day**: Handle 5,000+ bookings daily
- **Data Growth**: Support 1M+ records efficiently

### Security

- ✅ HTTPS/SSL encryption
- ✅ JWT authentication
- ✅ Role-based access control
- ✅ SQL injection prevention
- ✅ XSS protection
- ✅ CSRF protection
- ✅ Rate limiting
- ✅ Data encryption at rest

### Reliability

- ✅ Automated backups (daily)
- ✅ Disaster recovery plan
- ✅ Error tracking & alerting
- ✅ Database redundancy

### Usability

- ✅ Intuitive UI/UX
- ✅ Mobile responsive
- ✅ Accessibility (WCAG 2.1 AA)
- ✅ Multi-language support (future)

---

## 8. Success Metrics

### Acquisition Metrics

- ✅ User registrations per week
- ✅ Vehicles listed per week
- ✅ Customer acquisition cost (CAC)

### Engagement Metrics

- ✅ Monthly active users (MAU)
- ✅ Booking completion rate
- ✅ Average booking value
- ✅ Repeat customer rate

### Revenue Metrics

- ✅ GMV (Gross Merchandise Value)
- ✅ Commission revenue
- ✅ ARPU (Average Revenue Per User)

### Quality Metrics

- ✅ Customer satisfaction (NPS)
- ✅ Average review rating
- ✅ Dispute resolution rate
- ✅ System uptime

---

## 9. Market & Competition

### Market Size

- **TAM**: Miliaran rupiah per tahun (car rental market Indonesia)
- **SAM**: Millions dari urban travelers
- **SOM**: Targeting 1% market share in year 1

### Competitors

- **Direct**: Turo, Zipcar (international models)
- **Indirect**: Traditional rental companies, GrabCar
- **Our Differentiation**: Peer-to-peer model, lower prices, convenience

---

## 10. Go-To-Market Strategy

### Phase 1 (Month 1-2): Launch

- Soft launch dengan beta users
- Gather feedback
- Optimize based on feedback

### Phase 2 (Month 3-4): Growth

- Paid marketing (Google Ads, Social Media)
- Influencer partnerships
- PR & media coverage
- Referral program

### Phase 3 (Month 5-6): Scale

- Expand to new cities
- B2B partnerships
- Premium features

---

## 11. Monetization

### Revenue Streams

1. **Commission**: 15-20% dari setiap booking
2. **Premium Features**: Featured listings, analytics tools
3. **Insurance**: Add-on insurance packages
4. **Advertising**: Fleet owner ads, promotional opportunities

---

## 12. Roadmap

```
Q2 2026: MVP Launch
├── Auth system
├── Vehicle listing
├── Booking & payment
└── Basic dashboards

Q3 2026: Growth Phase
├── GPS tracking
├── Insurance integration
├── Advanced analytics
└── Marketing features

Q4 2026: Scale Phase
├── Expand to 10 cities
├── B2B partnerships
├── Premium tier
└── Driver service

Q1 2027: Optimization
├── AI recommendations
├── Mobile app
├── International expansion (planning)
└── Corporate accounts
```

---

## 13. Risk & Mitigation

| Risk                    | Impact         | Likelihood | Mitigation          |
| ----------------------- | -------------- | ---------- | ------------------- |
| Low adoption rate       | Revenue loss   | Medium     | Strong marketing    |
| Payment fraud           | Legal issues   | Medium     | Fraud detection     |
| Vehicle damage disputes | Customer trust | Medium     | Insurance, policies |
| Poor UX                 | User churn     | High       | User testing        |
| Competition             | Market loss    | High       | Differentiation     |

---

## 14. Key Dependencies

- ✅ Payment gateway (Midtrans/Xendit)
- ✅ Google Maps API (for location)
- ✅ Email service (for notifications)
- ✅ SMS service (for alerts)
- ✅ Cloud infrastructure

---

## 📚 Related Documents

- [USER_PERSONA.md](USER_PERSONA.md) - Detailed personas
- [PAIN_POINTS.md](PAIN_POINTS.md) - Problems & solutions
- [USERFLOW.md](USERFLOW.md) - User journeys
- [FEATURES/FUTURE_FEATURES.md](FEATURES/FUTURE_FEATURES.md) - Roadmap details

---

**Next**: Read [USER_PERSONA.md](USER_PERSONA.md) for more details on users.
