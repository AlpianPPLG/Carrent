# Testing Strategy - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Status**: Planning

---

## Overview

Strategi testing komprehensif untuk memastikan kualitas dan reliability CARRENT menggunakan pyramid testing approach.

---

## 📊 Testing Pyramid

```
         ▲
        /|\
       / | \
      /  |  \
     / E2E \ \
    /________\ \
   /          ∎ \
  / Integration  \
 /________________\
/                ∎ \
/  Unit Tests      \
/____________________\
     (Largest Base)
```

### Distribution:

- **Unit Tests**: 60-70% of tests
- **Integration Tests**: 20-30% of tests
- **E2E Tests**: 10-20% of tests

---

## 🧪 Unit Testing

### Setup

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
```

### Configuration

```javascript
// jest.config.js
export default {
  preset: "ts-jest",
  testEnvironment: "jsdom",
  roots: ["<rootDir>/src"],
  testMatch: ["**/__tests__/**/*.ts?(x)", "**/?(*.)+(spec|test).ts?(x)"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
};
```

### Example Unit Tests

```typescript
// src/lib/__tests__/auth.test.ts
import { hashPassword, comparePassword } from '@/lib/auth';

describe('Password Hashing', () => {
  it('should hash password correctly', async () => {
    const password = 'TestPassword123!';
    const hash = await hashPassword(password);

    expect(hash).not.toBe(password);
    expect(hash.length).toBeGreaterThan(20);
  });

  it('should compare password correctly', async () => {
    const password = 'TestPassword123!';
    const hash = await hashPassword(password);

    const isMatch = await comparePassword(password, hash);
    expect(isMatch).toBe(true);

    const isNotMatch = await comparePassword('WrongPassword', hash);
    expect(isNotMatch).toBe(false);
  });
});

// Component tests
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/atoms/Button';

describe('Button Component', () => {
  it('should render button with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click</Button>);

    screen.getByRole('button').click();
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

### Run Tests

```bash
npm test
npm test -- --coverage  # With coverage report
npm test -- --watch     # Watch mode
```

---

## 🔗 Integration Testing

### Setup

```bash
npm install --save-dev supertest @types/supertest
```

### Testing API Routes

```typescript
// src/pages/api/__tests__/vehicles.test.ts
import { createMocks } from "node-mocks-http";
import handler from "../vehicles/index";

describe("/api/vehicles", () => {
  it("should return list of vehicles", async () => {
    const { req, res } = createMocks({
      method: "GET",
      headers: {
        Authorization: "Bearer valid-token",
      },
    });

    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    const data = JSON.parse(res._getData());
    expect(Array.isArray(data)).toBe(true);
  });

  it("should return 401 without token", async () => {
    const { req, res } = createMocks({
      method: "GET",
    });

    await handler(req, res);

    expect(res._getStatusCode()).toBe(401);
  });

  it("should create vehicle successfully", async () => {
    const { req, res } = createMocks({
      method: "POST",
      headers: {
        Authorization: "Bearer owner-token",
      },
      body: {
        name: "Toyota Avanza",
        type: "MINIVAN",
        capacity: 7,
        pricePerDay: 500000,
      },
    });

    await handler(req, res);

    expect(res._getStatusCode()).toBe(201);
    const data = JSON.parse(res._getData());
    expect(data.vehicle.name).toBe("Toyota Avanza");
  });
});
```

### Database Testing

```typescript
// Testing with actual database (development only)
describe("Booking Service Integration", () => {
  beforeEach(async () => {
    // Reset database
    await prisma.booking.deleteMany();
  });

  it("should create booking with valid data", async () => {
    const booking = await bookingService.createBooking("customer-1", {
      vehicleId: "vehicle-1",
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      locationId: "loc-1",
    });

    expect(booking.id).toBeDefined();
    expect(booking.status).toBe("PENDING_PAYMENT");
  });

  it("should fail if vehicle not available", async () => {
    await expect(
      bookingService.createBooking("customer-1", {
        vehicleId: "unavailable-vehicle",
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        locationId: "loc-1",
      }),
    ).rejects.toThrow("Vehicle not available");
  });
});
```

---

## 🌐 End-to-End Testing

### Setup Playwright

```bash
npm install --save-dev @playwright/test
npx playwright install
```

### Configuration

```typescript
// playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
```

### Example E2E Tests

```typescript
// e2e/booking-flow.spec.ts
import { test, expect } from "@playwright/test";

test("should complete booking flow", async ({ page }) => {
  // 1. Navigate to home
  await page.goto("/");
  expect(page).toHaveTitle(/CARRENT/);

  // 2. Search vehicles
  await page.fill('input[placeholder="Start Date"]', "2024-05-01");
  await page.fill('input[placeholder="End Date"]', "2024-05-08");
  await page.click('button:has-text("Search")');

  // 3. Wait for results
  await page.waitForSelector(".vehicle-card");
  const vehicles = await page.locator(".vehicle-card").count();
  expect(vehicles).toBeGreaterThan(0);

  // 4. Click first vehicle
  await page.click(".vehicle-card:first-child");
  await page.waitForURL(/\/vehicles\/\w+/);

  // 5. Click book button
  await page.click('button:has-text("Book Now")');
  await page.waitForURL(/\/bookings\/\w+/);

  // 6. Fill form
  await page.fill('input[name="firstName"]', "John");
  await page.fill('input[name="lastName"]', "Doe");
  await page.fill('input[name="email"]', "john@example.com");
  await page.fill('input[name="phone"]', "08123456789");

  // 7. Select payment method
  await page.click('input[value="CARD"]');

  // 8. Submit form
  await page.click('button:has-text("Confirm Booking")');

  // 9. Verify success
  await page.waitForURL(/\/bookings\/\w+\/confirmation/);
  await expect(page.locator("text=Booking Confirmed")).toBeVisible();
});
```

### Authentication E2E Test

```typescript
// e2e/auth-flow.spec.ts
test("should login successfully", async ({ page }) => {
  await page.goto("/auth/login");

  await page.fill('input[type="email"]', "user@example.com");
  await page.fill('input[type="password"]', "Password123!");
  await page.click('button:has-text("Login")');

  await page.waitForURL("/dashboard");
  await expect(page.locator("text=Welcome")).toBeVisible();
});

test("should show error on invalid credentials", async ({ page }) => {
  await page.goto("/auth/login");

  await page.fill('input[type="email"]', "user@example.com");
  await page.fill('input[type="password"]', "WrongPassword");
  await page.click('button:has-text("Login")');

  await expect(page.locator("text=Invalid credentials")).toBeVisible();
});
```

---

## 🎯 Test Data Management

### Test Fixtures

```typescript
// e2e/fixtures/users.ts
export const testUsers = {
  customer: {
    email: "customer@test.com",
    password: "TestPassword123!",
    fullName: "Test Customer",
  },
  owner: {
    email: "owner@test.com",
    password: "TestPassword123!",
    fullName: "Test Owner",
  },
  admin: {
    email: "admin@test.com",
    password: "TestPassword123!",
    fullName: "Test Admin",
  },
};

export const testVehicles = {
  sedan: {
    name: "Toyota Camry",
    type: "SEDAN",
    capacity: 5,
    pricePerDay: 400000,
  },
  minivan: {
    name: "Toyota Avanza",
    type: "MINIVAN",
    capacity: 7,
    pricePerDay: 500000,
  },
};
```

### Seed Test Database

```typescript
// e2e/setup.ts
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";

const prisma = new PrismaClient();

export async function seedTestData() {
  // Clear existing data
  await prisma.booking.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const customer = await prisma.user.create({
    data: {
      email: "customer@test.com",
      password: await hashPassword("TestPassword123!"),
      fullName: "Test Customer",
      role: "CUSTOMER",
    },
  });

  // Create vehicles
  const vehicle = await prisma.vehicle.create({
    data: {
      ownerId: "owner-id",
      name: "Toyota Camry",
      type: "SEDAN",
      capacity: 5,
      pricePerDay: 400000,
      status: "ACTIVE",
    },
  });

  return { customer, vehicle };
}
```

---

## 📊 Coverage Goals

| Area       | Target |
| ---------- | ------ |
| Statements | >80%   |
| Branches   | >75%   |
| Functions  | >80%   |
| Lines      | >80%   |

### Generate Coverage Report

```bash
npm test -- --coverage
npm test -- --coverage --coverage-reporters=html

# Open: coverage/index.html
```

---

## ⚡ Performance Testing

### Lighthouse CI

```bash
npm install --save-dev @lhci/cli@0.9.x @lhci/core@0.9.x
```

---

## 📚 Related Documentation

- [TESTING/UNIT_TESTS.md](UNIT_TESTS.md) - Unit test details
- [TESTING/INTEGRATION_TESTS.md](INTEGRATION_TESTS.md) - Integration test details
- [TESTING/E2E_TESTS.md](E2E_TESTS.md) - E2E test details

---

**Next**: Read detailed test documentation for each level.
