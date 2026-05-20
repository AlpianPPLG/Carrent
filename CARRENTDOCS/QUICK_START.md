# ⚡ Quick Start - CARRENT Platform

**Waktu estimasi**: 5-10 menit untuk setup dasar

---

## 📋 Prerequisites

Pastikan sudah terinstall di sistem Anda:

```bash
# Check Node.js version (harus v18+)
node --version

# Check npm version (harus v8+)
npm --version

# Check MySQL (harus v8+)
mysql --version
```

Jika belum terinstall:

- **Node.js**: Download dari https://nodejs.org/
- **MySQL**: Download dari https://www.mysql.com/downloads/
- **Git**: Download dari https://git-scm.com/

---

## 🚀 Step 1: Clone Repository

```bash
# Clone project
git clone https://github.com/yourname/carrent.git

# Navigate to project folder
cd carrent

# Verify folder structure
ls -la
```

**Expected output**: Anda seharusnya lihat folder `src/`, `docs/`, `prisma/`, etc.

---

## 📥 Step 2: Install Dependencies

```bash
# Install all npm packages
npm install

# Verify installation
npm list

# Should show Next.js, Prisma, React, dll
```

**Duration**: 3-5 menit tergantung internet speed

**Troubleshooting**:

- Jika error, coba `npm cache clean --force` lalu `npm install` lagi
- Pastikan Node.js version compatible

---

## 🔑 Step 3: Setup Environment Variables

```bash
# Copy environment template
cp .env.example .env

# Edit .env dengan text editor
nano .env
# atau buka dengan VS Code
code .env
```

**Isi file `.env` dengan:**

```env
# Database
DATABASE_URL="mysql://root:@localhost:3306/carrent"

# JWT Secret
JWT_SECRET="your-secret-key-change-in-production"

# API URLs
NEXT_PUBLIC_API_URL="http://localhost:3000"

# Google Maps (optional)
NEXT_PUBLIC_GOOGLE_MAPS_KEY="your-google-maps-key"

# Payment Gateway (optional)
MIDTRANS_SERVER_KEY="your-midtrans-key"
MIDTRANS_CLIENT_KEY="your-midtrans-client-key"
```

**⚠️ Important**: Jangan commit `.env` ke git! Sudah ada di `.gitignore`

---

## 🗄️ Step 4: Database Setup

### A. Create Database

```bash
# Login ke MySQL
mysql -u root

# Dalam MySQL prompt, buat database
CREATE DATABASE carrent;
EXIT;
```

Atau gunakan GUI tool seperti DBeaver / MySQL Workbench

### B. Generate Prisma Client

```bash
# Generate Prisma Client
npm run db:generate
```

**Output**: Akan terlihat "Generated Prisma Client..."

### C. Push Schema to Database

```bash
# Create tables sesuai schema
npm run db:push
```

**Output**: Akan terlihat "✔ Database synced, migration recorded in migration_lock.toml"

### D. Seed Database (Optional)

```bash
# Seed dengan data awal
npm run db:seed
```

**Output**: Akan terlihat "✔ Database seeded successfully"

Ini akan create:

- ✅ 1 Admin user (admin@carrent.com)
- ✅ 1 Fleet Owner (fleetowner@carrent.com)
- ✅ 1 Customer (customer@carrent.com)
- ✅ 20 Sample vehicles
- ✅ 5 Sample bookings

---

## 🌐 Step 5: Start Development Server

```bash
# Start dev server
npm run dev

# Server akan berjalan di http://localhost:3000
```

**Expected output**:

```
> next dev
- ready started server on 0.0.0.0:3000, url: http://localhost:3000
```

**Jangan close terminal ini!** Server akan terus berjalan.

---

## 🎉 Step 6: First Run

### A. Open Browser

Buka browser dan pergi ke:

```
http://localhost:3000
```

Anda seharusnya lihat **landing page CARRENT** dengan hero section.

### B. Test Login

Klik **"Login"** tombol, kemudian test dengan credentials:

**Test 1: Customer Login**

- Email: `customer@carrent.com`
- Password: `password123`
- Role: **Customer** (tombol 1)

Expected: Redirect ke `/dashboard` dengan customer dashboard

**Test 2: Fleet Owner Login**

- Email: `fleetowner@carrent.com`
- Password: `password123`
- Role: **Fleet Owner** (tombol 2)

Expected: Redirect ke `/dashboard` dengan fleet owner dashboard

**Test 3: Admin Login**

- Email: `admin@carrent.com`
- Password: `password123`
- Role: **Admin** (tombol 3)

Expected: Redirect ke `/dashboard/admin` dengan admin dashboard

### C. Browse Vehicles

1. Buka halaman `/vehicles`
2. Anda seharusnya lihat list 20 sample vehicles
3. Klik salah satu vehicle untuk lihat detail

---

## ✅ Step 7: Verification Checklist

Pastikan semua ini sudah berjalan:

- ✅ Server berjalan di http://localhost:3000
- ✅ Landing page muncul
- ✅ Login berfungsi untuk semua 3 role
- ✅ Database ter-connect
- ✅ Sample data terload
- ✅ Navigation bar berfungsi
- ✅ Tidak ada error di console browser (F12)
- ✅ Tidak ada error di terminal server

---

## 🔗 Langkah Selanjutnya

Setelah setup berhasil, Anda siap untuk:

1. **Baca dokumentasi**: [docs/INDEX.md](docs/INDEX.md)
2. **Understand architecture**: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
3. **Setup development**: [docs/DEVELOPMENT/DEVELOPMENT_SETUP.md](docs/DEVELOPMENT/DEVELOPMENT_SETUP.md)
4. **Follow coding standards**: [docs/DEVELOPMENT/CODING_STANDARDS.md](docs/DEVELOPMENT/CODING_STANDARDS.md)

---

## 🆘 Troubleshooting

### Problem: Port 3000 sudah digunakan

```bash
# Windows - Find process using port 3000
netstat -ano | findstr :3000

# Atau jalankan di port berbeda
npm run dev -- -p 3001
```

### Problem: Database connection error

```
# Pastikan MySQL running
# Windows: Check Services
# Mac: brew services list
# Linux: systemctl status mysql

# Test connection
mysql -u root -h localhost
```

### Problem: Module not found errors

```bash
# Clear node_modules dan reinstall
rm -rf node_modules package-lock.json
npm install
```

### Problem: Prisma errors

```bash
# Regenerate Prisma
npm run db:generate

# Reset database (WARNING: Data will be lost)
npm run db:reset
```

---

## 📞 Getting Help

Jika masih ada masalah:

1. **Check Troubleshooting**: [docs/DEVELOPMENT/TROUBLESHOOTING.md](docs/DEVELOPMENT/TROUBLESHOOTING.md)
2. **Read FAQ**: [docs/ADDITIONAL/FAQ.md](docs/ADDITIONAL/FAQ.md)
3. **GitHub Issues**: Cek issue yang sama
4. **Ask for Help**: Buat issue baru dengan detail error

---

## 🎯 You're Ready!

Congrats! 🎉 Setup sudah selesai dan siap untuk development.

**Next**: Baca [docs/GUIDES/GETTING_STARTED.md](docs/GUIDES/GETTING_STARTED.md) untuk guide yang lebih detail.

---

**Estimated time to this point: ~10 minutes** ⏱️

Happy coding! 🚀
