# Backend Architecture - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Status**: Planning

---

## Overview

Dokumen ini menjelaskan arsitektur backend CARRENT secara detail, termasuk layer-layer, flow data, dan implementasi teknologi.

---

## 🏗️ Layered Architecture

Backend CARRENT mengikuti **Layered Architecture Pattern** dengan 4 layer utama:

```
┌─────────────────────────────────────────────┐
│    API Routes Layer (Next.js /api/*)        │
│    - Request handling                       │
│    - Response formatting                    │
│    - HTTP error handling                    │
└─────────────────────┬───────────────────────┘
                      │
┌─────────────────────▼───────────────────────┐
│    Service/Business Logic Layer             │
│    - Business rules                         │
│    - Data validation                        │
│    - Service coordination                   │
└─────────────────────┬───────────────────────┘
                      │
┌─────────────────────▼───────────────────────┐
│    Repository/Data Access Layer             │
│    - Prisma ORM queries                     │
│    - Database abstraction                   │
│    - Query optimization                     │
└─────────────────────┬───────────────────────┘
                      │
┌─────────────────────▼───────────────────────┐
│    Database Layer                           │
│    - MySQL tables                           │
│    - Relationships & indexes                │
│    - Data persistence                       │
└─────────────────────────────────────────────┘
```

---

## 📦 Layer Details

### Layer 1: API Routes Layer

**Location**: `src/pages/api/`
**Responsibility**: HTTP request/response handling

#### Structure:

```
src/pages/api/
├── auth/
│   ├── register.ts      - POST /api/auth/register
│   ├── login.ts         - POST /api/auth/login
│   └── verify.ts        - POST /api/auth/verify
│
├── vehicles/
│   ├── index.ts         - GET/POST /api/vehicles
│   └── [id].ts          - GET/PUT/DELETE /api/vehicles/[id]
│
├── bookings/
│   ├── index.ts         - GET/POST /api/bookings
│   └── [id].ts          - GET/PUT /api/bookings/[id]
│
├── payments/
│   └── process.ts       - POST /api/payments/process
│
├── users/
│   ├── profile.ts       - GET/PUT /api/users/profile
│   └── documents.ts     - POST /api/users/documents
│
└── admin/
    ├── users.ts         - GET/PUT/DELETE /api/admin/users
    ├── bookings.ts      - GET /api/admin/bookings
    └── analytics.ts     - GET /api/admin/analytics
```

#### Typical Endpoint Implementation:

```typescript
// src/pages/api/bookings/index.ts
import { NextApiRequest, NextApiResponse } from "next";
import { verifyAuth } from "@/lib/auth";
import { bookingService } from "@/services/bookingService";
import { validateBookingInput } from "@/lib/validations";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    // 1. Verify authentication
    const user = await verifyAuth(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    // 2. Route to correct handler
    if (req.method === "GET") {
      const bookings = await bookingService.getBookings(user.id);
      return res.status(200).json(bookings);
    }

    if (req.method === "POST") {
      // 3. Validate input
      const validated = validateBookingInput(req.body);

      // 4. Call service
      const booking = await bookingService.createBooking(user.id, validated);

      // 5. Return response
      return res.status(201).json(booking);
    }

    res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
}
```

**Responsibilities**:

- ✅ Verify JWT token
- ✅ Route requests
- ✅ Call services
- ✅ Format responses
- ✅ Handle HTTP errors

---

### Layer 2: Service/Business Logic Layer

**Location**: `src/services/`
**Responsibility**: Core business logic & rules

#### Structure:

```
src/services/
├── authService.ts      - Auth logic
├── vehicleService.ts   - Vehicle operations
├── bookingService.ts   - Booking operations
├── paymentService.ts   - Payment processing
├── userService.ts      - User operations
├── reviewService.ts    - Review & rating logic
└── adminService.ts     - Admin operations
```

#### Example Service:

```typescript
// src/services/bookingService.ts
import { prisma } from "@/lib/prisma";
import { createPaymentIntent } from "@/lib/payments";

interface CreateBookingInput {
  vehicleId: string;
  startDate: Date;
  endDate: Date;
  locationId: string;
}

export class BookingService {
  // Create a new booking
  async createBooking(customerId: string, input: CreateBookingInput) {
    // 1. Validate vehicle availability
    const isAvailable = await this.checkAvailability(
      input.vehicleId,
      input.startDate,
      input.endDate,
    );

    if (!isAvailable) {
      throw new Error("Vehicle not available for selected dates");
    }

    // 2. Calculate price
    const price = await this.calculatePrice(
      input.vehicleId,
      input.startDate,
      input.endDate,
    );

    // 3. Create booking record
    const booking = await prisma.booking.create({
      data: {
        customerId,
        vehicleId: input.vehicleId,
        startDate: input.startDate,
        endDate: input.endDate,
        locationId: input.locationId,
        totalPrice: price,
        status: "PENDING_PAYMENT",
      },
    });

    // 4. Create payment intent
    const paymentIntent = await createPaymentIntent(booking.id, price);

    return { booking, paymentIntent };
  }

  // Check vehicle availability
  private async checkAvailability(
    vehicleId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<boolean> {
    const conflicts = await prisma.booking.findMany({
      where: {
        vehicleId,
        status: { not: "CANCELLED" },
        OR: [
          {
            startDate: { lte: endDate },
            endDate: { gte: startDate },
          },
        ],
      },
    });

    return conflicts.length === 0;
  }

  // Calculate total price
  private async calculatePrice(
    vehicleId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<number> {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId },
    });

    const days = Math.ceil(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    return vehicle.pricePerDay * days;
  }
}

export const bookingService = new BookingService();
```

**Responsibilities**:

- ✅ Implement business rules
- ✅ Validate data
- ✅ Coordinate operations
- ✅ Handle errors gracefully
- ✅ No direct HTTP knowledge

---

### Layer 3: Repository/Data Access Layer

**Location**: `src/repositories/` atau menggunakan Prisma langsung
**Responsibility**: Database queries & abstraction

#### Using Prisma:

```typescript
// Contoh queries dengan Prisma

// Create booking
await prisma.booking.create({
  data: {
    customerId: "user-123",
    vehicleId: "vehicle-456",
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    totalPrice: 3500000,
    status: "PENDING_PAYMENT",
  },
});

// Get bookings with relations
await prisma.booking.findMany({
  where: { customerId: "user-123" },
  include: {
    vehicle: true,
    customer: true,
    payment: true,
  },
  orderBy: { createdAt: "desc" },
});

// Update booking status
await prisma.booking.update({
  where: { id: "booking-123" },
  data: { status: "CONFIRMED" },
});

// Get with pagination
await prisma.booking.findMany({
  skip: (page - 1) * limit,
  take: limit,
});

// Aggregate (analytics)
await prisma.booking.aggregate({
  _count: true,
  _sum: { totalPrice: true },
  where: { status: "COMPLETED" },
});
```

**Responsibilities**:

- ✅ Execute database queries
- ✅ Handle relationships
- ✅ Optimize queries
- ✅ Use transactions for complex operations
- ✅ Return clean data

---

### Layer 4: Database Layer

**Location**: MySQL database
**Responsibility**: Data persistence

#### Key Tables:

```sql
-- Users (customers, owners, admins)
users
├── id (UUID)
├── email (unique)
├── password (hashed)
├── fullName
├── role (CUSTOMER, OWNER, ADMIN)
├── verified (boolean)
└── timestamps

-- Vehicles
vehicles
├── id (UUID)
├── ownerId (FK users)
├── name
├── type (SEDAN, SUV, MINIVAN)
├── capacity
├── pricePerDay
├── status (ACTIVE, MAINTENANCE)
└── images (relation)

-- Bookings
bookings
├── id (UUID)
├── customerId (FK users)
├── vehicleId (FK vehicles)
├── startDate
├── endDate
├── totalPrice
├── status (PENDING_PAYMENT, CONFIRMED, etc)
└── timestamps

-- Payments
payments
├── id (UUID)
├── bookingId (FK bookings)
├── amount
├── method (CARD, TRANSFER, E-WALLET)
├── status (PENDING, SUCCESS, FAILED)
└── timestamps
```

---

## 📡 Request Flow Diagram

```
1. Client sends request
   POST /api/bookings
   {vehicleId, startDate, endDate}
           │
           ▼
2. API Route Handler (auth middleware)
   ├── Verify JWT token
   ├── Check user exists
   └── Extract user ID
           │
           ▼
3. Input Validation
   ├── Validate dates
   ├── Validate vehicleId
   └── Check business rules
           │
           ▼
4. Call Service Layer
   bookingService.createBooking(userId, input)
   ├── Check availability
   ├── Calculate price
   ├── Create booking record
   └── Create payment intent
           │
           ▼
5. Data Access Layer (Prisma)
   ├── Query vehicle
   ├── Check conflicts
   ├── Insert booking
   └── Return booking
           │
           ▼
6. Response Formatting
   {
     booking: {...},
     paymentIntent: {...}
   }
           │
           ▼
7. Return to Client
   201 Created
```

---

## 🔐 Authentication & Authorization Flow

```
Request with token
   │
   ▼
┌─────────────────────────────────────┐
│  Verify JWT Token                   │
├─────────────────────────────────────┤
│ - Extract token from header         │
│ - Verify signature with secret      │
│ - Check expiration                  │
└─────────────────────┬───────────────┘
                      │
          ┌───────────┴───────────┐
          │                       │
      Valid                   Invalid
        │                       │
        ▼                       ▼
┌──────────────────┐    Return 401
│ Extract user ID  │    Unauthorized
└──────┬───────────┘
       │
       ▼
┌──────────────────────────────────────┐
│ Check User Authorization             │
├──────────────────────────────────────┤
│ - Check user role                    │
│ - Check resource ownership           │
│ - Check permissions                  │
└──────────────────┬───────────────────┘
                   │
         ┌─────────┴─────────┐
         │                   │
    Authorized          Unauthorized
         │                   │
         ▼                   ▼
    Continue          Return 403 Forbidden
```

---

## 💾 Database Design Principles

### 1. Normalization

- ✅ Reduce data redundancy
- ✅ Single source of truth
- ✅ Example: Vehicle owner in `vehicles.ownerId`, not duplicated

### 2. Foreign Keys & Relationships

- ✅ Maintain referential integrity
- ✅ Prevent orphaned records
- ✅ Example: `bookings.vehicleId` references `vehicles.id`

### 3. Indexing

- ✅ Index frequently queried columns
- ✅ Example: Index on `vehicles.ownerId`, `bookings.customerId`
- ✅ Improve query performance

### 4. Soft Deletes

- ✅ Keep deleted data for audit trail
- ✅ Add `deletedAt` column
- ✅ Filter out in queries: `where: { deletedAt: null }`

### 5. Timestamps

- ✅ Track record creation & updates
- ✅ Add `createdAt`, `updatedAt` to all tables
- ✅ Support audit logging

---

## 🔄 Transaction Management

### Example: Complete Booking Workflow

```typescript
async function completeBooking(bookingId: string, paymentId: string) {
  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Update booking status
      const booking = await tx.booking.update({
        where: { id: bookingId },
        data: { status: "CONFIRMED" },
      });

      // 2. Update payment status
      await tx.payment.update({
        where: { id: paymentId },
        data: { status: "SUCCESS" },
      });

      // 3. Update vehicle availability
      await tx.vehicle.update({
        where: { id: booking.vehicleId },
        data: { availableFrom: booking.endDate },
      });

      // 4. Create notification
      await tx.notification.create({
        data: {
          userId: booking.customerId,
          type: "BOOKING_CONFIRMED",
          bookingId: booking.id,
        },
      });

      return booking;
    });

    return result;
  } catch (error) {
    // All operations rolled back
    throw error;
  }
}
```

---

## 📊 Error Handling Strategy

```
Error Occurring
   │
   ▼
┌─────────────────────────────────────┐
│ Categorize Error                    │
├─────────────────────────────────────┤
│ - Validation Error (400)            │
│ - Authentication Error (401)        │
│ - Authorization Error (403)         │
│ - Not Found Error (404)             │
│ - Business Logic Error (422)        │
│ - Server Error (500)                │
└─────────────────┬───────────────────┘
                  │
        ┌─────────┴─────────┐
        │                   │
    Log Error          Return Response
        │                   │
        ▼                   ▼
    Sentry           {error, statusCode}
   (external)
```

---

## 🧪 Testing Strategy

### Unit Tests

```typescript
// Test service logic in isolation
describe("BookingService", () => {
  it("should create booking with correct price", async () => {
    const input = {
      vehicleId: "v1",
      startDate: new Date(),
      endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    };

    const booking = await bookingService.createBooking("user1", input);
    expect(booking.totalPrice).toBe(1500000); // 3 days * 500k
  });
});
```

### Integration Tests

```typescript
// Test API routes with database
describe('POST /api/bookings', () => {
  it('should create booking successfully', async () => {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({...}),
      headers: { Authorization: 'Bearer token' },
    });

    expect(response.status).toBe(201);
    expect(response.body.booking).toBeDefined();
  });
});
```

---

## 🚀 Performance Optimization

### Query Optimization

```typescript
// ❌ Bad: N+1 queries
const bookings = await prisma.booking.findMany();
for (const booking of bookings) {
  booking.customer = await prisma.user.findUnique({...});
}

// ✅ Good: Eager loading
const bookings = await prisma.booking.findMany({
  include: { customer: true },
});
```

### Caching

```typescript
// Cache frequently accessed data
const vehicles = await Redis.get("all_vehicles");
if (!vehicles) {
  const fresh = await prisma.vehicle.findMany();
  await Redis.set("all_vehicles", fresh, 3600); // 1 hour
}
```

---

## 📚 Related Documentation

- [API_SPECIFICATION.md](API_SPECIFICATION.md) - All endpoints
- [ERD.md](ERD.md) - Database diagram
- [DATABASE_SETUP.md](DATABASE_SETUP.md) - Setup instructions
- [AUTHENTICATION.md](AUTHENTICATION.md) - Auth system details

---

**Next**: Read [API_SPECIFICATION.md](API_SPECIFICATION.md) for detailed endpoint documentation.
