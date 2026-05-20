# Database Setup - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Status**: Planning

---

## Overview

Panduan lengkap untuk setup database MySQL dan Prisma untuk CARRENT.

---

## 📋 Prerequisites

- MySQL Server 8.0+ installed
- Node.js 18+ installed
- npm or yarn package manager

---

## 🚀 Setup Steps

### Step 1: Install MySQL

#### On Windows

```bash
# Download from MySQL website
# Run installer
# Choose Development Machine setup
# Use port 3306 (default)
# Create root password
# Configure MySQL as Windows service
```

#### On macOS

```bash
brew install mysql
brew services start mysql
mysql_secure_installation
```

#### On Linux

```bash
sudo apt-get install mysql-server
sudo mysql_secure_installation
```

### Step 2: Create Database

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE carrent_dev;

# Create user
CREATE USER 'carrent'@'localhost' IDENTIFIED BY 'your-secure-password';

# Grant privileges
GRANT ALL PRIVILEGES ON carrent_dev.* TO 'carrent'@'localhost';
FLUSH PRIVILEGES;

# Exit
EXIT;
```

### Step 3: Setup Environment

Create `.env.local` file:

```env
# Database
DATABASE_URL="mysql://carrent:your-secure-password@localhost:3306/carrent_dev"

# JWT
JWT_SECRET="your-jwt-secret-min-32-chars"

# Payment (Midtrans)
MIDTRANS_SERVER_KEY="your-midtrans-key"
MIDTRANS_CLIENT_KEY="your-midtrans-client-key"

# Email (SendGrid)
SENDGRID_API_KEY="your-sendgrid-key"

# Other
NODE_ENV="development"
```

### Step 4: Setup Prisma

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Create initial migration
npx prisma migrate dev --name init

# Seed database (optional)
npx prisma db seed
```

### Step 5: Verify Setup

```bash
# Open Prisma Studio
npx prisma studio

# Check database
npx prisma db execute --stdin < schema.prisma
```

---

## 📊 Prisma Configuration

### `prisma/schema.prisma`

```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id        String    @id @default(uuid())
  email     String    @unique
  password  String
  fullName  String
  role      UserRole  @default(CUSTOMER)
  verified  Boolean   @default(false)

  vehicles  Vehicle[]
  bookings  Booking[]
  reviews   Review[]

  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?
}

enum UserRole {
  CUSTOMER
  OWNER
  ADMIN
}

// ... more models
```

---

## 🔄 Migrations

### Create Migration

```bash
# After updating schema.prisma
npx prisma migrate dev --name add_new_table

# Review SQL in prisma/migrations folder
```

### Migration File Example

```sql
-- prisma/migrations/20260428000000_init/migration.sql

CREATE TABLE `users` (
  `id` VARCHAR(36) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `fullName` VARCHAR(255) NOT NULL,
  `role` ENUM('CUSTOMER', 'OWNER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  `verified` BOOLEAN NOT NULL DEFAULT false,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  `deletedAt` DATETIME(3),

  UNIQUE INDEX `users_email_key`(`email`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Apply Migrations

```bash
# Development
npx prisma migrate dev

# Production
npx prisma migrate deploy
```

---

## 🌱 Database Seeding

### Create Seed File

```typescript
// prisma/seed.ts

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.create({
    data: {
      email: "admin@carrent.com",
      password: adminPassword,
      fullName: "Admin User",
      role: "ADMIN",
      verified: true,
    },
  });

  // Create owner
  const ownerPassword = await bcrypt.hash("owner123", 10);
  const owner = await prisma.user.create({
    data: {
      email: "owner@carrent.com",
      password: ownerPassword,
      fullName: "Fleet Owner",
      role: "OWNER",
      verified: true,
    },
  });

  // Create customer
  const customerPassword = await bcrypt.hash("customer123", 10);
  const customer = await prisma.user.create({
    data: {
      email: "customer@carrent.com",
      password: customerPassword,
      fullName: "Customer User",
      role: "CUSTOMER",
      verified: true,
    },
  });

  // Create vehicles
  const vehicles = await prisma.vehicle.createMany({
    data: [
      {
        ownerId: owner.id,
        name: "Toyota Avanza",
        type: "MINIVAN",
        capacity: 7,
        plate: "B 1234 ABC",
        year: 2022,
        pricePerDay: 500000,
        status: "ACTIVE",
      },
      {
        ownerId: owner.id,
        name: "Honda CR-V",
        type: "SUV",
        capacity: 5,
        plate: "B 5678 DEF",
        year: 2023,
        pricePerDay: 750000,
        status: "ACTIVE",
      },
    ],
  });

  console.log("Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

### Add Seed Script to `package.json`

```json
{
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
}
```

### Run Seed

```bash
npx prisma db seed
```

---

## 🔍 Database Queries

### Using Prisma Client

```typescript
// src/lib/prisma.ts
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

// src/pages/api/vehicles/index.ts
import { prisma } from "@/lib/prisma";

// Get all vehicles
const vehicles = await prisma.vehicle.findMany({
  include: { owner: true },
  where: { status: "ACTIVE" },
});

// Create booking
const booking = await prisma.booking.create({
  data: {
    customerId: "user-123",
    vehicleId: "vehicle-123",
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    totalPrice: 3500000,
  },
});

// Update with transaction
await prisma.$transaction(async (tx) => {
  await tx.booking.update({
    where: { id: "booking-123" },
    data: { status: "CONFIRMED" },
  });

  await tx.payment.update({
    where: { id: "payment-123" },
    data: { status: "SUCCESS" },
  });
});
```

---

## 🛠️ Maintenance Commands

### Backup Database

```bash
# MySQL dump
mysqldump -u carrent -p carrent_dev > backup_$(date +%Y%m%d).sql

# Restore
mysql -u carrent -p carrent_dev < backup_20260428.sql
```

### Reset Database

```bash
# ⚠️ WARNING: Deletes all data
npx prisma migrate reset

# Or manually
DROP DATABASE carrent_dev;
CREATE DATABASE carrent_dev;
npx prisma migrate deploy
npx prisma db seed
```

### View Database

```bash
# Open Prisma Studio
npx prisma studio

# Opens http://localhost:5555 with database UI
```

---

## 🧪 Testing Database

### Create Test Database

```bash
# Create test database
CREATE DATABASE carrent_test;
CREATE USER 'carrent_test'@'localhost' IDENTIFIED BY 'test-password';
GRANT ALL PRIVILEGES ON carrent_test.* TO 'carrent_test'@'localhost';
FLUSH PRIVILEGES;
```

### Test Database URL

```env
# .env.test
DATABASE_URL="mysql://carrent_test:test-password@localhost:3306/carrent_test"
```

### Setup Test Database

```bash
# In test setup
NODE_ENV=test npx prisma migrate deploy
```

---

## 🔐 Security Checklist

- ✅ Use strong passwords for database user
- ✅ Don't commit `.env` file
- ✅ Use `.env.example` for template
- ✅ Restrict database user privileges
- ✅ Regular backups
- ✅ Use environment variables for secrets
- ✅ SSL/TLS for remote connections

---

## 🚨 Troubleshooting

### Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solution**:

- Check MySQL is running: `sudo service mysql start`
- Verify DATABASE_URL in `.env.local`
- Check credentials

### Migration Error

```
Error: Migration pending
```

**Solution**:

```bash
npx prisma migrate resolve --rolled-back migration_name
```

### Permission Denied

```
Error: Access denied for user
```

**Solution**:

```bash
# Grant privileges
GRANT ALL PRIVILEGES ON carrent_dev.* TO 'carrent'@'localhost';
FLUSH PRIVILEGES;
```

---

## 📚 Related Documentation

- [ERD.md](ERD.md) - Database schema
- [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md) - Backend overview
- [API_SPECIFICATION.md](API_SPECIFICATION.md) - API endpoints

---

**Next**: Read [ERD.md](ERD.md) for detailed database schema.
