# 🚗 CARRENT - Platform Rental Mobil Indonesia

[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-38bdf8)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.x-2d3748)](https://www.prisma.io/)
[![MySQL](https://img.shields.io/badge/MySQL-8.x-4479A1)](https://www.mysql.com/)

Platform rental mobil terpercaya untuk menjelajahi Indonesia dengan kenyamanan maksimal.

---

## 🎯 Status Project

**Current Phase**: 📋 Planning & Documentation
**Last Updated**: 28 Apr 2026
**Overall Status**: 🟡 In Planning

---

## ✨ Fitur Utama

- 🚗 **Katalog Mobil** - Ribuan mobil tersedia dengan berbagai tipe dan harga
- 📅 **Booking Online** - Pesan mobil dengan mudah untuk tanggal yang Anda inginkan
- 👨‍💼 **Driver Management** - Pilih driver profesional atau self-drive
- 💳 **Payment Gateway** - Pembayaran aman dengan berbagai metode
- ⭐ **Review & Rating** - Baca review dari penyewa sebelumnya
- 🔐 **Insurance & Protection** - Berbagai pilihan proteksi untuk kenyamanan Anda
- 📊 **Dashboard Lengkap** - Dashboard untuk Customer, Fleet Owner, dan Admin
- 🎨 **Modern UI** - Interface yang modern dan responsif dengan shadcn/ui
- 📍 **GPS Tracking** - Lacak lokasi kendaraan secara real-time
- 📱 **Mobile Responsive** - Akses dari perangkat apa saja

---

## 🛠️ Tech Stack

### Frontend

- **Framework**: Next.js 14 (Pages Router)
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 3.x + shadcn/ui
- **State Management**: React Context API
- **Maps**: Google Maps API / Mapbox
- **Real-time**: Socket.io untuk tracking

### Backend

- **Runtime**: Node.js v18+
- **API**: Next.js API Routes
- **Database**: MySQL 8.x
- **ORM**: Prisma 5.x
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Payment**: Midtrans / Xendit API

### DevOps & Tools

- **Version Control**: Git / GitHub
- **Package Manager**: npm / yarn
- **Build Tool**: Next.js bundler
- **Containerization**: Docker (optional)
- **Deployment**: Vercel / Railway / AWS
- **CI/CD**: GitHub Actions

---

## 👥 User Roles

### 1. 🧑‍💼 **Customer (Penyewa)**

- Browse dan cari mobil
- Buat booking dengan date range
- Manage bookings aktif
- Upload dokumen (SIM, KTP)
- Bayar dengan aman
- Tracking GPS mobil
- Rate & review pengalaman

### 2. 🏢 **Fleet Owner (Pemilik Armada)**

- Manage inventory mobil
- Set harga dinamis
- Accept/reject booking requests
- Track earnings & revenue
- Manage drivers
- View booking history
- Analytics dashboard

### 3. 🛠️ **Admin (Platform Manager)**

- Manage all users (customer, fleet owner, driver)
- Verify fleet owners & drivers
- Set platform policies
- Manage insurance packages
- Track all bookings globally
- Revenue & analytics
- Dispute resolution

---

## 📋 Prerequisites

Pastikan sudah terinstall:

- Node.js v18 atau lebih baru
- MySQL 8.x
- npm atau yarn
- Git

---

## 🚀 Quick Start (5 Menit)

```bash
# 1. Clone repository
git clone https://github.com/yourname/carrent.git
cd carrent

# 2. Install dependencies
npm install

# 3. Setup environment variables
cp .env.example .env

# 4. Setup database
npm run db:generate
npm run db:push
npm run db:seed

# 5. Run development server
npm run dev

# 6. Buka browser
open http://localhost:3000
```

Untuk setup lebih detail, lihat [QUICK_START.md](QUICK_START.md)

---

## 📝 Demo Login Credentials

Setelah seeding, gunakan kredensial berikut:

| Role            | Email                  | Password    | Role Button |
| --------------- | ---------------------- | ----------- | ----------- |
| **Customer**    | customer@carrent.com   | password123 | Button 1    |
| **Fleet Owner** | fleetowner@carrent.com | password123 | Button 2    |
| **Admin**       | admin@carrent.com      | password123 | Button 3    |
| **Driver**      | driver@carrent.com     | password123 | Button 4    |

---

## 📚 Documentation

Dokumentasi lengkap tersedia di folder `docs/`. Mari mulai dari:

1. **[QUICK_START.md](QUICK_START.md)** - Setup cepat (5 menit)
2. **[docs/INDEX.md](docs/INDEX.md)** - Master documentation index
3. **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** - System architecture overview
4. **[docs/PRD.md](docs/PRD.md)** - Product requirements document

Lihat [docs/INDEX.md](docs/INDEX.md) untuk daftar lengkap semua dokumentasi.

---

## 📊 Project Status

### Phase 1: Planning & Documentation ✅ (Current)

- Documentation structure
- Architecture planning
- Database design
- API specification

### Phase 2: Foundation & Setup ⏳ (Next)

- Project initialization
- Database setup
- Authentication system
- Core utilities

### Phase 3: Core Features 📋 (Planned)

- Vehicle catalog & management
- Booking system
- Payment integration
- User dashboards

### Phase 4: Advanced Features 📋 (Planned)

- GPS tracking
- Insurance system
- Review & rating
- Analytics

Lihat [PROGRESS.md](PROGRESS.md) untuk tracking detail.

---

## 🎯 Key Features Detail

### Vehicle Rental System

- Browse 1000+ vehicles
- Dynamic pricing (weekday, weekend, season)
- Insurance options
- Driver selection

### Booking Management

- Date range selection
- Real-time availability
- Multiple vehicle types
- Confirmation workflow

### Payment Processing

- Credit card
- Bank transfer
- E-wallet
- Installment option

### Driver Management

- Professional driver selection
- Driver ratings & background check
- Self-drive option
- Driver verification

### GPS & Tracking

- Real-time vehicle tracking
- Route optimization
- Geofencing
- Emergency alert

### Analytics

- Customer dashboard
- Fleet owner analytics
- Admin platform metrics
- Revenue reporting

---

## 🔐 Security Features

- ✅ JWT-based authentication
- ✅ Role-based access control (RBAC)
- ✅ SSL/TLS encryption
- ✅ PCI DSS compliant payment
- ✅ Data encryption at rest
- ✅ Regular security audits

---

## 🚀 Deployment Options

- **Vercel** - Recommended for frontend
- **Railway** - Full-stack deployment
- **AWS** - Enterprise deployment
- **DigitalOcean** - Affordable VPS
- **Google Cloud** - Scalable infrastructure

Lihat [docs/DEPLOYMENT/DEPLOYMENT_STRATEGY.md](docs/DEPLOYMENT/DEPLOYMENT_STRATEGY.md) untuk detail.

---

## 📞 Support & Help

### Documentation

- 📖 [Full Documentation](docs/INDEX.md)
- ❓ [FAQ](docs/ADDITIONAL/FAQ.md)
- 🔍 [Troubleshooting](docs/DEVELOPMENT/TROUBLESHOOTING.md)

### Community

- 💬 GitHub Discussions
- 🐛 GitHub Issues
- 📧 Email: support@carrent.com

### Development Help

- 👨‍💻 [Developer Guide](docs/GUIDES/GETTING_STARTED.md)
- 🏗️ [Architecture Overview](docs/ARCHITECTURE.md)
- 📋 [Coding Standards](docs/DEVELOPMENT/CODING_STANDARDS.md)

---

## 📄 License

MIT License - Bebas untuk digunakan dan dikembangkan

---

## 🙏 Credits

Dibuat dengan ❤️ untuk memudahkan rental mobil di Indonesia

---

## 📊 Stats

- 📚 **Documentation Files**: 40+
- 📝 **Code Examples**: 100+
- 🎯 **Features Documented**: 15+
- ⏱️ **Last Updated**: 28 Apr 2026

---

**Happy Coding! 🚀**

Mulai dari [QUICK_START.md](QUICK_START.md) atau [docs/INDEX.md](docs/INDEX.md)
