# Entity Relationship Diagram (ERD) - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Status**: Planning

---

## Overview

Dokumen ini menjelaskan struktur database CARRENT, termasuk tabel-tabel, kolom-kolom, relationships, dan constraints.

---

## 📊 ER Diagram

```
┌─────────────────┐
│     USERS       │
├─────────────────┤
│ id (PK)         │◄─────────┐
│ email (UNIQUE)  │          │
│ password        │          │
│ fullName        │          │
│ role            │          │
│ phone           │          │
│ verified        │          │
│ avatar          │          │
│ createdAt       │          │
│ updatedAt       │          │
└─────────────────┘          │
         ▲                    │
         │                    │
    1    │ N              1   │ N
         │                    │
┌────────┴──────┐      ┌──────┴──────┐
│   VEHICLES     │      │   BOOKINGS  │
├────────────────┤      ├─────────────┤
│ id (PK)        │      │ id (PK)     │
│ ownerId (FK)───┼──────→ customerId  │
│ name           │      │ vehicleId   │
│ type           │      │ startDate   │
│ capacity       │      │ endDate     │
│ plate          │      │ totalPrice  │
│ pricePerDay    │      │ status      │
│ year           │      │ location    │
│ images         │      │ createdAt   │
│ status         │      │ updatedAt   │
│ createdAt      │      └─────────────┘
│ updatedAt      │              │
└────────────────┘              │ 1:1
                                │
                        ┌───────▼────────┐
                        │   PAYMENTS     │
                        ├────────────────┤
                        │ id (PK)        │
                        │ bookingId (FK) │
                        │ amount         │
                        │ method         │
                        │ status         │
                        │ transactionId  │
                        │ createdAt      │
                        └────────────────┘

┌─────────────────┐
│    REVIEWS      │
├─────────────────┤
│ id (PK)         │
│ bookingId (FK)──┼──────┐
│ reviewerId (FK) │      │
│ rating          │      │ N:1
│ comment         │      │
│ createdAt       │      ▼
│ updatedAt       │   BOOKINGS
└─────────────────┘

┌──────────────────────┐
│    NOTIFICATIONS     │
├──────────────────────┤
│ id (PK)              │
│ userId (FK)──────────────┐
│ type                 │    │
│ message              │    N:1
│ read                 │    │
│ relatedId            │    │
│ createdAt            │    ▼
└──────────────────────┘   USERS

┌──────────────────────┐
│    DOCUMENTS         │
├──────────────────────┤
│ id (PK)              │
│ userId (FK)──────────────┐
│ type                 │    │
│ url                  │    N:1
│ verified             │    │
│ createdAt            │    ▼
│ updatedAt            │   USERS
└──────────────────────┘
```

---

## 📋 Table Specifications

### 1. USERS Table

**Purpose**: Store all users (customers, fleet owners, admins)

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  fullName VARCHAR(255) NOT NULL,
  role ENUM('CUSTOMER', 'OWNER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  phone VARCHAR(20),
  verified BOOLEAN DEFAULT false,
  avatar VARCHAR(500),
  address TEXT,
  city VARCHAR(100),
  province VARCHAR(100),
  zipCode VARCHAR(10),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,

  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_createdAt (createdAt)
);
```

| Column    | Type         | Constraint    | Purpose                          |
| --------- | ------------ | ------------- | -------------------------------- |
| id        | UUID         | PK            | Unique identifier                |
| email     | VARCHAR(255) | UNIQUE        | Login credential                 |
| password  | VARCHAR(255) | NOT NULL      | Hashed password                  |
| fullName  | VARCHAR(255) | NOT NULL      | User's name                      |
| role      | ENUM         | NOT NULL      | User type (customer/owner/admin) |
| phone     | VARCHAR(20)  |               | Contact phone                    |
| verified  | BOOLEAN      | DEFAULT false | Email verification status        |
| avatar    | VARCHAR(500) |               | Profile picture URL              |
| address   | TEXT         |               | Physical address                 |
| createdAt | TIMESTAMP    | DEFAULT NOW   | Account creation time            |
| updatedAt | TIMESTAMP    | AUTO UPDATE   | Last update time                 |
| deletedAt | TIMESTAMP    | NULL          | Soft delete marker               |

**Indexes**:

- ✅ email (for login lookup)
- ✅ role (for filtering users by type)
- ✅ createdAt (for analytics)

---

### 2. VEHICLES Table

**Purpose**: Store vehicle information

```sql
CREATE TABLE vehicles (
  id VARCHAR(36) PRIMARY KEY,
  ownerId VARCHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  type ENUM('SEDAN', 'SUV', 'MINIVAN', 'TRUCK', 'LUXURY') NOT NULL,
  capacity INT NOT NULL,
  transmission ENUM('MANUAL', 'AUTOMATIC') DEFAULT 'AUTOMATIC',
  plate VARCHAR(20) UNIQUE NOT NULL,
  chassis VARCHAR(50),
  engine VARCHAR(100),
  year YEAR NOT NULL,
  color VARCHAR(50),
  pricePerDay DECIMAL(12, 2) NOT NULL,
  pricePerWeek DECIMAL(12, 2),
  pricePerMonth DECIMAL(12, 2),
  status ENUM('ACTIVE', 'INACTIVE', 'MAINTENANCE') DEFAULT 'ACTIVE',
  description TEXT,
  features JSON,

  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,

  FOREIGN KEY (ownerId) REFERENCES users(id),
  INDEX idx_ownerId (ownerId),
  INDEX idx_status (status),
  INDEX idx_type (type),
  INDEX idx_pricePerDay (pricePerDay)
);
```

**Key Columns**:

- `ownerId`: References users.id (fleet owner)
- `type`: Vehicle category (affects pricing)
- `pricePerDay`: Base rental price
- `status`: Availability status
- `features`: JSON array of features (e.g., ["AC", "Power Steering", "ABS"])

---

### 3. BOOKINGS Table

**Purpose**: Store booking records

```sql
CREATE TABLE bookings (
  id VARCHAR(36) PRIMARY KEY,
  customerId VARCHAR(36) NOT NULL,
  vehicleId VARCHAR(36) NOT NULL,
  startDate DATETIME NOT NULL,
  endDate DATETIME NOT NULL,
  pickupLocationId VARCHAR(36),
  dropoffLocationId VARCHAR(36),
  driverId VARCHAR(36),
  totalPrice DECIMAL(12, 2) NOT NULL,
  insuranceAmount DECIMAL(12, 2) DEFAULT 0,
  addOnsCost DECIMAL(12, 2) DEFAULT 0,
  status ENUM('PENDING_PAYMENT', 'CONFIRMED', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING_PAYMENT',
  paymentStatus ENUM('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED') DEFAULT 'PENDING',
  notes TEXT,
  cancellationReason TEXT,

  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  cancelledAt TIMESTAMP NULL,

  FOREIGN KEY (customerId) REFERENCES users(id),
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id),
  FOREIGN KEY (driverId) REFERENCES users(id),

  INDEX idx_customerId (customerId),
  INDEX idx_vehicleId (vehicleId),
  INDEX idx_status (status),
  INDEX idx_startDate (startDate),
  INDEX idx_endDate (endDate)
);
```

**Key Columns**:

- `customerId`: References users.id (renter)
- `vehicleId`: References vehicles.id (rented vehicle)
- `startDate/endDate`: Rental period
- `totalPrice`: Complete cost (base + insurance + addons)
- `status`: Current booking status
- `paymentStatus`: Payment progress

**Status Flow**:

```
PENDING_PAYMENT → CONFIRMED → COMPLETED
      ↓              ↓
    CANCELLED    CANCELLED
```

---

### 4. PAYMENTS Table

**Purpose**: Store payment transactions

```sql
CREATE TABLE payments (
  id VARCHAR(36) PRIMARY KEY,
  bookingId VARCHAR(36) NOT NULL UNIQUE,
  amount DECIMAL(12, 2) NOT NULL,
  method ENUM('CARD', 'TRANSFER', 'EWALLET', 'OTHER') NOT NULL,
  provider VARCHAR(50),
  transactionId VARCHAR(100) UNIQUE,
  status ENUM('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED') DEFAULT 'PENDING',
  reference VARCHAR(100),
  failureReason TEXT,

  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  paidAt TIMESTAMP NULL,

  FOREIGN KEY (bookingId) REFERENCES bookings(id),
  INDEX idx_bookingId (bookingId),
  INDEX idx_status (status),
  INDEX idx_transactionId (transactionId)
);
```

**Payment Flow**:

```
PENDING → SUCCESS → [COMPLETED after vehicle return]
  ↓
FAILED [requires retry]
```

---

### 5. REVIEWS Table

**Purpose**: Store customer reviews and ratings

```sql
CREATE TABLE reviews (
  id VARCHAR(36) PRIMARY KEY,
  bookingId VARCHAR(36) NOT NULL UNIQUE,
  reviewerId VARCHAR(36) NOT NULL,
  vehicleId VARCHAR(36) NOT NULL,
  ownerId VARCHAR(36) NOT NULL,
  rating INT CHECK(rating >= 1 AND rating <= 5) NOT NULL,
  comment TEXT,
  cleanliness INT,
  condition INT,
  communication INT,
  punctuality INT,

  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (bookingId) REFERENCES bookings(id),
  FOREIGN KEY (reviewerId) REFERENCES users(id),
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id),
  FOREIGN KEY (ownerId) REFERENCES users(id),

  INDEX idx_vehicleId (vehicleId),
  INDEX idx_ownerId (ownerId),
  INDEX idx_rating (rating)
);
```

---

### 6. NOTIFICATIONS Table

**Purpose**: Store user notifications

```sql
CREATE TABLE notifications (
  id VARCHAR(36) PRIMARY KEY,
  userId VARCHAR(36) NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255),
  message TEXT NOT NULL,
  relatedId VARCHAR(36),
  read BOOLEAN DEFAULT false,

  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  readAt TIMESTAMP NULL,

  FOREIGN KEY (userId) REFERENCES users(id),
  INDEX idx_userId (userId),
  INDEX idx_read (read)
);
```

**Types**:

- `BOOKING_CREATED`
- `BOOKING_CONFIRMED`
- `BOOKING_COMPLETED`
- `PAYMENT_SUCCESS`
- `REVIEW_RECEIVED`
- `NEW_BOOKING_REQUEST` (for owners)

---

### 7. DOCUMENTS Table

**Purpose**: Store user documents (ID, License, etc)

```sql
CREATE TABLE documents (
  id VARCHAR(36) PRIMARY KEY,
  userId VARCHAR(36) NOT NULL,
  type ENUM('ID_CARD', 'DRIVING_LICENSE', 'VEHICLE_LICENSE', 'INSURANCE') NOT NULL,
  url VARCHAR(500) NOT NULL,
  verified BOOLEAN DEFAULT false,
  expiryDate DATE,
  verifiedBy VARCHAR(36),
  rejectionReason TEXT,

  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP NULL,

  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (verifiedBy) REFERENCES users(id),

  INDEX idx_userId (userId),
  INDEX idx_verified (verified)
);
```

---

### 8. LOCATIONS Table (Future)

**Purpose**: Store pickup/dropoff locations

```sql
CREATE TABLE locations (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),

  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_city (city),
  SPATIAL INDEX (POINT(latitude, longitude))
);
```

---

## 🔗 Relationships Summary

| From          | To               | Type | Description                      |
| ------------- | ---------------- | ---- | -------------------------------- |
| vehicles      | users            | N:1  | Multiple vehicles per owner      |
| bookings      | users (customer) | N:1  | Multiple bookings per customer   |
| bookings      | vehicles         | N:1  | Multiple bookings per vehicle    |
| bookings      | users (driver)   | N:1  | Booking may have optional driver |
| payments      | bookings         | 1:1  | One payment per booking          |
| reviews       | bookings         | 1:1  | One review per booking           |
| reviews       | users (reviewer) | N:1  | Multiple reviews by user         |
| reviews       | vehicles         | N:1  | Multiple reviews per vehicle     |
| notifications | users            | N:1  | Multiple notifications per user  |
| documents     | users            | N:1  | Multiple documents per user      |

---

## 🔐 Foreign Key Constraints

```
vehicles.ownerId → users.id (CASCADE DELETE)
bookings.customerId → users.id (CASCADE DELETE)
bookings.vehicleId → vehicles.id (CASCADE DELETE)
bookings.driverId → users.id (SET NULL)
payments.bookingId → bookings.id (CASCADE DELETE)
reviews.bookingId → bookings.id (CASCADE DELETE)
reviews.reviewerId → users.id (CASCADE DELETE)
reviews.ownerId → users.id (CASCADE DELETE)
notifications.userId → users.id (CASCADE DELETE)
documents.userId → users.id (CASCADE DELETE)
```

---

## 📈 Query Performance Indexes

### Essential Indexes:

```sql
-- User lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Vehicle searches
CREATE INDEX idx_vehicles_ownerId ON vehicles(ownerId);
CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_vehicles_type ON vehicles(type);
CREATE INDEX idx_vehicles_pricePerDay ON vehicles(pricePerDay);

-- Booking lookups
CREATE INDEX idx_bookings_customerId ON bookings(customerId);
CREATE INDEX idx_bookings_vehicleId ON bookings(vehicleId);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_dateRange ON bookings(startDate, endDate);

-- Review lookups
CREATE INDEX idx_reviews_vehicleId ON reviews(vehicleId);
CREATE INDEX idx_reviews_ownerId ON reviews(ownerId);
CREATE INDEX idx_reviews_rating ON reviews(rating);

-- Notification lookups
CREATE INDEX idx_notifications_userId ON notifications(userId);
CREATE INDEX idx_notifications_read ON notifications(read);
```

---

## 🗂️ Naming Conventions

### Tables

- ✅ Plural form: `users`, `vehicles`, `bookings`
- ✅ PascalCase in code, snake_case in SQL

### Columns

- ✅ Singular form: `userId`, not `userIds`
- ✅ camelCase: `createdAt`, `pricePerDay`
- ✅ Foreign keys: `userId`, `vehicleId` (end with `Id`)
- ✅ Booleans: `verified`, `deleted`, `isActive`
- ✅ Timestamps: `createdAt`, `updatedAt`, `deletedAt`, `paidAt`

### Enums

- ✅ UPPERCASE: `ACTIVE`, `PENDING_PAYMENT`
- ✅ Meaningful names

---

## 💡 Design Decisions

### 1. Soft Deletes

- ✅ Keep historical data
- ✅ No hard deletes for audit trail
- ✅ Filter `WHERE deletedAt IS NULL` in queries

### 2. Timestamps on Everything

- ✅ `createdAt`: When record created
- ✅ `updatedAt`: When last modified
- ✅ `deletedAt`: When deleted (soft delete)
- ✅ Specific timestamps: `paidAt`, `cancelledAt`, `readAt`

### 3. UUIDs for Primary Keys

- ✅ Better for distributed systems
- ✅ Can't guess/increment IDs
- ✅ No sequential pattern

### 4. JSON for Flexible Data

- ✅ Vehicle features (array of strings)
- ✅ Booking metadata
- ✅ Notification data

### 5. Enums for Status Fields

- ✅ Type safety
- ✅ Limited valid values
- ✅ Better for reporting

---

## 🔄 Migrations

### Migration Strategy:

1. ✅ Version control all migrations
2. ✅ Reversible migrations
3. ✅ Small, focused changes
4. ✅ Test in development first

### Example Prisma Migration:

```typescript
// prisma/migrations/001_initial_schema/migration.sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  -- ...
);

CREATE TABLE vehicles (
  id VARCHAR(36) PRIMARY KEY,
  ownerId VARCHAR(36) NOT NULL,
  -- ...
  FOREIGN KEY (ownerId) REFERENCES users(id)
);
```

---

## 📚 Related Documentation

- [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md) - Backend layers
- [DATABASE_SETUP.md](DATABASE_SETUP.md) - Setup & migration
- [API_SPECIFICATION.md](API_SPECIFICATION.md) - API endpoints

---

**Next**: Read [DATABASE_SETUP.md](DATABASE_SETUP.md) for database setup instructions.
