# Integration Tests Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🔗 Integration Testing Overview

Integration tests verify that multiple components work together correctly, testing the interaction between layers.

**Testing Pyramid**: 70% unit, 20% integration, 10% E2E

---

## 🛠️ Setup

### Installation

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
npm install --save-dev ts-jest @types/jest
```

### Configuration

**jest.config.js**:

```javascript
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src", "<rootDir>/__tests__"],
  testMatch: ["**/__tests__/**/*.test.ts", "**/?(*.)+(spec|test).ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  collectCoverageFrom: ["src/**/*.{ts,tsx}", "!src/**/*.d.ts"],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
};
```

---

## 📋 Test Structure

### API + Database Integration

```typescript
import { describe, it, expect, beforeEach, afterEach } from "@jest/globals";
import { PrismaClient } from "@prisma/client";
import request from "supertest";
import app from "@/app";

const prisma = new PrismaClient();

describe("Vehicle API Integration", () => {
  beforeEach(async () => {
    // Setup test database
    await prisma.vehicle.deleteMany();
  });

  afterEach(async () => {
    // Cleanup
    await prisma.$disconnect();
  });

  describe("POST /api/vehicles", () => {
    it("should create vehicle and save to database", async () => {
      // Arrange
      const vehicleData = {
        brand: "Toyota",
        model: "Fortuner",
        type: "SUV",
        dailyPrice: 500000,
      };
      const ownerToken = await getOwnerAuthToken();

      // Act
      const response = await request(app)
        .post("/api/vehicles")
        .set("Authorization", `Bearer ${ownerToken}`)
        .send(vehicleData);

      // Assert
      expect(response.status).toBe(201);
      expect(response.body.id).toBeDefined();

      // Verify in database
      const savedVehicle = await prisma.vehicle.findUnique({
        where: { id: response.body.id },
      });
      expect(savedVehicle?.brand).toBe("Toyota");
    });

    it("should validate required fields", async () => {
      const response = await request(app)
        .post("/api/vehicles")
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ brand: "Toyota" }); // Missing required fields

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });
  });

  describe("GET /api/vehicles/:id", () => {
    it("should retrieve vehicle with related data", async () => {
      // Arrange: Create test data
      const owner = await createTestOwner();
      const vehicle = await prisma.vehicle.create({
        data: {
          brand: "Toyota",
          ownerId: owner.id,
          // ... other fields
        },
      });

      // Act
      const response = await request(app).get(`/api/vehicles/${vehicle.id}`);

      // Assert
      expect(response.status).toBe(200);
      expect(response.body.brand).toBe("Toyota");
      expect(response.body.owner).toBeDefined();
    });
  });
});
```

---

## 🎯 Booking Flow Integration Test

```typescript
describe("Booking Flow Integration", () => {
  let customer: User;
  let owner: User;
  let vehicle: Vehicle;
  let customerToken: string;
  let ownerToken: string;

  beforeEach(async () => {
    // Create test users
    customer = await createTestCustomer();
    owner = await createTestOwner();
    customerToken = generateToken(customer);
    ownerToken = generateToken(owner);

    // Create test vehicle
    vehicle = await prisma.vehicle.create({
      data: {
        brand: "Toyota",
        model: "Fortuner",
        ownerId: owner.id,
        dailyPrice: 500000,
        status: "ACTIVE",
      },
    });
  });

  it("should complete full booking flow", async () => {
    // 1. Search vehicles
    const searchResponse = await request(app)
      .get("/api/vehicles/search")
      .query({
        pickupDate: "2024-02-15",
        dropoffDate: "2024-02-20",
      });

    expect(searchResponse.status).toBe(200);
    expect(searchResponse.body.vehicles.length).toBeGreaterThan(0);

    // 2. Create booking
    const bookingResponse = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        vehicleId: vehicle.id,
        pickupDate: "2024-02-15",
        dropoffDate: "2024-02-20",
        pickupLocation: "Jakarta",
      });

    expect(bookingResponse.status).toBe(201);
    const bookingId = bookingResponse.body.id;
    expect(bookingResponse.body.status).toBe("PENDING_PAYMENT");

    // 3. Process payment (mock)
    await mockPaymentWebhook({
      order_id: bookingId,
      transaction_status: "settlement",
    });

    // 4. Verify booking confirmed
    const bookingCheckResponse = await request(app)
      .get(`/api/bookings/${bookingId}`)
      .set("Authorization", `Bearer ${customerToken}`);

    expect(bookingCheckResponse.body.status).toBe("CONFIRMED");

    // 5. Verify notification sent
    const notifications = await prisma.notification.findMany({
      where: {
        userId: customer.id,
        type: "BOOKING",
      },
    });
    expect(notifications.length).toBeGreaterThan(0);

    // 6. Verify owner notified
    const ownerNotifications = await prisma.notification.findMany({
      where: {
        userId: owner.id,
        type: "BOOKING",
      },
    });
    expect(ownerNotifications.length).toBeGreaterThan(0);
  });

  it("should prevent overlapping bookings", async () => {
    // Create first booking
    const booking1 = await prisma.booking.create({
      data: {
        vehicleId: vehicle.id,
        customerId: customer.id,
        ownerId: owner.id,
        pickupDate: new Date("2024-02-15"),
        dropoffDate: new Date("2024-02-20"),
        status: "CONFIRMED",
        totalPrice: 2500000,
        dailyPrice: 500000,
        rentalDays: 5,
      },
    });

    // Try to create overlapping booking
    const response = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        vehicleId: vehicle.id,
        pickupDate: "2024-02-18",
        dropoffDate: "2024-02-22",
      });

    expect(response.status).toBe(409);
    expect(response.body.error).toContain("not available");
  });
});
```

---

## 👤 Authentication Integration Test

```typescript
describe('Authentication Integration', () => {
  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  it('should register and login user', async () => {
    // 1. Register
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'newuser@test.com',
        password: 'TestPassword123!',
        name: 'New User',
        role: 'CUSTOMER',
      });

    expect(registerResponse.status).toBe(201);
    const userId = registerResponse.body.id;

    // Verify user created in database
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    expect(user?.email).toBe('newuser@test.com');

    // 2. Login with same credentials
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'newuser@test.com',
        password: 'TestPassword123!',
      });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.token).toBeDefined();

    // 3. Use token to access protected endpoint
    const protected Response = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${loginResponse.body.token}`);

    expect(protectedResponse.status).toBe(200);
    expect(protectedResponse.body.email).toBe('newuser@test.com');
  });

  it('should refresh token', async () => {
    // Create user and get tokens
    const user = await createTestUser();
    const { accessToken, refreshToken } = generateTokenPair(user);

    // Use refresh token to get new access token
    const response = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken });

    expect(response.status).toBe(200);
    expect(response.body.accessToken).toBeDefined();
    expect(response.body.accessToken).not.toBe(accessToken);
  });

  it('should logout', async () => {
    const user = await createTestUser();
    const token = generateToken(user);

    // Logout
    const logoutResponse = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);

    expect(logoutResponse.status).toBe(200);

    // Token should be invalidated
    const protectedResponse = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${token}`);

    expect(protectedResponse.status).toBe(401);
  });
});
```

---

## 💳 Payment Integration Test

```typescript
describe("Payment Integration", () => {
  it("should handle payment webhook", async () => {
    // Create booking
    const booking = await createTestBooking({
      status: "PENDING_PAYMENT",
    });

    // Mock Midtrans webhook
    const webhookPayload = {
      order_id: booking.id,
      transaction_status: "settlement",
      transaction_id: "txn-123",
      gross_amount: booking.totalPrice,
    };

    // Process webhook
    const response = await request(app)
      .post("/api/payments/webhook")
      .send(webhookPayload);

    expect(response.status).toBe(200);

    // Verify booking status updated
    const updatedBooking = await prisma.booking.findUnique({
      where: { id: booking.id },
    });
    expect(updatedBooking?.status).toBe("CONFIRMED");

    // Verify payment record created
    const payment = await prisma.payment.findFirst({
      where: { bookingId: booking.id },
    });
    expect(payment?.status).toBe("SUCCESS");
  });
});
```

---

## 🧩 Review System Integration Test

```typescript
describe("Review System Integration", () => {
  it("should create review and update vehicle rating", async () => {
    // Create completed booking
    const booking = await createCompletedBooking();

    // Submit review
    const reviewResponse = await request(app)
      .post("/api/reviews")
      .set("Authorization", `Bearer ${getCustomerToken()}`)
      .send({
        bookingId: booking.id,
        rating: 5,
        title: "Excellent!",
        comment: "Great vehicle and service",
      });

    expect(reviewResponse.status).toBe(201);

    // Verify review created
    const review = await prisma.review.findUnique({
      where: { bookingId: booking.id },
    });
    expect(review?.rating).toBe(5);

    // Verify vehicle rating updated
    const stats = await getVehicleRatingStats(booking.vehicleId);
    expect(stats.averageRating).toBe(5);
    expect(stats.totalReviews).toBe(1);
  });
});
```

---

## 🧪 Running Tests

### All Integration Tests

```bash
npm run test:integration
```

### Specific Test Suite

```bash
npm run test:integration -- booking.test.ts
```

### With Coverage

```bash
npm run test:integration -- --coverage
```

### Watch Mode

```bash
npm run test:integration -- --watch
```

---

## 📊 Coverage Report

```bash
npm run test:integration -- --coverage

# Output
PASS  __tests__/api/booking.test.ts
PASS  __tests__/api/payment.test.ts
PASS  __tests__/api/review.test.ts
----------|---------|---------|---------|---------|------|
 Statements   | Branches | Functions | Lines   |Uncovered |
 -----------|---------|---------|---------|---------|------|
  78.5%    |  72.3%   |  81.2%   |  78.9%   |
 -----------|---------|---------|---------|---------|------|
```

---

## 🐛 Debugging

### Enable Logs

```bash
DEBUG=* npm run test:integration
```

### Run Single Test

```bash
npm run test:integration -- -t "should complete booking"
```

### Debug in VS Code

**launch.json**:

```json
{
  "type": "node",
  "request": "launch",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": ["--runInBand"],
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
}
```

---

## 📚 Related Documentation

- [TESTING_STRATEGY.md](TESTING_STRATEGY.md)
- [TESTING_DETAILED.md](TESTING_DETAILED.md)
- [E2E_TESTS.md](E2E_TESTS.md)

---

**Integration tests = Real-world scenarios! 🔗**
