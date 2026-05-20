# Testing Strategy - CARRENT (Detailed)

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🏛️ Testing Pyramid

```
        /\
       /  \          E2E Tests (10%)
      /    \         Integration (20%)
     /      \        Unit Tests (70%)
    /________\
```

### Distribution

- **Unit Tests**: 70% (~60-70 tests)
- **Integration Tests**: 20% (~20-30 tests)
- **E2E Tests**: 10% (~10-15 scenarios)

---

## ✅ Unit Testing

### Setup

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
```

### Example: Testing Utility Function

```typescript
// src/lib/price.ts
export function calculateBookingPrice(
  pricePerDay: number,
  days: number,
  discountPercent: number = 0,
): number {
  const subtotal = pricePerDay * days;
  const discount = subtotal * (discountPercent / 100);
  return subtotal - discount;
}

// src/lib/price.test.ts
describe("calculateBookingPrice", () => {
  it("should calculate price without discount", () => {
    const result = calculateBookingPrice(100000, 3, 0);
    expect(result).toBe(300000);
  });

  it("should apply discount correctly", () => {
    const result = calculateBookingPrice(100000, 3, 10);
    expect(result).toBe(270000);
  });

  it("should handle edge cases", () => {
    expect(calculateBookingPrice(100000, 0, 0)).toBe(0);
    expect(calculateBookingPrice(0, 3, 10)).toBe(0);
  });
});
```

### Example: Testing React Component

```typescript
// src/components/atoms/Button.tsx
export function Button({ onClick, children, disabled }: ButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

// src/components/atoms/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('should render button with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Click me</Button>);

    fireEvent.click(screen.getByText('Click me'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Button disabled>Click me</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

### Example: Testing Service

```typescript
// src/lib/booking-service.ts
export class BookingService {
  async createBooking(data: CreateBookingDTO): Promise<Booking> {
    const validation = validateBooking(data);
    if (!validation.isValid) {
      throw new ValidationError(validation.errors);
    }
    return await api.post("/bookings", data);
  }
}

// src/lib/booking-service.test.ts
describe("BookingService", () => {
  let service: BookingService;

  beforeEach(() => {
    service = new BookingService();
  });

  it("should create booking successfully", async () => {
    const mockData = {
      vehicleId: "v123",
      startDate: "2026-05-01",
      endDate: "2026-05-03",
    };

    const result = await service.createBooking(mockData);
    expect(result.id).toBeDefined();
  });

  it("should throw error for invalid data", async () => {
    const invalidData = {
      vehicleId: "", // Invalid
      startDate: "2026-05-01",
      endDate: "2026-05-03",
    };

    await expect(service.createBooking(invalidData)).rejects.toThrow();
  });
});
```

---

## 🔗 Integration Testing

### Example: API Route Testing

```typescript
// src/pages/api/vehicles/index.ts
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method === "GET") {
    const vehicles = await prisma.vehicle.findMany();
    res.status(200).json(vehicles);
  } else {
    res.status(405).end();
  }
}

// src/pages/api/vehicles/__tests__/index.test.ts
import { createMocks } from "node-mocks-http";
import handler from "../index";

describe("/api/vehicles", () => {
  it("should return vehicles", async () => {
    const { req, res } = createMocks({
      method: "GET",
    });

    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
    expect(JSON.parse(res._getData())).toHaveLength(3);
  });

  it("should return 405 for POST", async () => {
    const { req, res } = createMocks({
      method: "POST",
    });

    await handler(req, res);

    expect(res._getStatusCode()).toBe(405);
  });
});
```

### Example: Database Integration Test

```typescript
describe("Booking Database", () => {
  let bookingId: string;

  beforeEach(async () => {
    // Seed test data
    await prisma.booking.deleteMany();
  });

  it("should create booking", async () => {
    const booking = await prisma.booking.create({
      data: {
        vehicleId: "v123",
        customerId: "u123",
        startDate: new Date("2026-05-01"),
        endDate: new Date("2026-05-03"),
        totalPrice: 300000,
        status: "CONFIRMED",
      },
    });

    expect(booking.id).toBeDefined();
    bookingId = booking.id;
  });

  it("should retrieve booking", async () => {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    expect(booking?.status).toBe("CONFIRMED");
  });

  it("should update booking status", async () => {
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: "COMPLETED" },
    });

    expect(updated.status).toBe("COMPLETED");
  });
});
```

---

## 🎭 E2E Testing

### Setup

```bash
npm install --save-dev @playwright/test
npx playwright install
```

### Example: Complete Booking Flow

```typescript
// e2e/booking.spec.ts
import { test, expect } from "@playwright/test";

test("complete booking flow", async ({ page }) => {
  // 1. Visit home page
  await page.goto("http://localhost:3000");

  // 2. Search for vehicles
  await page.fill('input[name="search"]', "Toyota");
  await page.click('button:has-text("Search")');

  // 3. Wait for results and select first vehicle
  await page.waitForSelector('[data-testid="vehicle-card"]');
  await page.click('[data-testid="vehicle-card"]:first-child');

  // 4. Check vehicle details
  await expect(page.locator("h1")).toContainText("Toyota");

  // 5. Click book button
  await page.click('button:has-text("Book Now")');

  // 6. Fill booking details
  await page.fill('input[name="startDate"]', "2026-05-01");
  await page.fill('input[name="endDate"]', "2026-05-03");

  // 7. Proceed to payment
  await page.click('button:has-text("Proceed to Payment")');

  // 8. Verify confirmation page
  await expect(page).toHaveURL(/.*\/confirmation/);
  await expect(page.locator("text=Booking Confirmed")).toBeVisible();
});
```

### Example: Authentication Flow

```typescript
test("user login flow", async ({ page }) => {
  await page.goto("http://localhost:3000/login");

  await page.fill('input[type="email"]', "user@example.com");
  await page.fill('input[type="password"]', "password123");
  await page.click('button:has-text("Login")');

  // Verify redirect to dashboard
  await expect(page).toHaveURL(/.*\/dashboard/);
  await expect(page.locator("text=Welcome")).toBeVisible();
});
```

---

## 📊 Test Coverage Goals

```
Statements: > 80%
Branches:   > 75%
Functions:  > 80%
Lines:      > 80%
```

### Running Coverage Report

```bash
npm test -- --coverage

# Output:
# ├─ src/lib/price.ts: 95%
# ├─ src/lib/auth.ts: 88%
# ├─ src/components/Button.tsx: 92%
# └─ Total: 85%
```

---

## 🚀 Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test price.test.ts

# Run with coverage
npm test -- --coverage

# Run E2E tests
npx playwright test

# Run E2E tests in headed mode (see browser)
npx playwright test --headed
```

---

## 📚 Related Documentation

- [TESTING_STRATEGY.md](TESTING_STRATEGY.md) - Overview
- [UNIT_TESTS.md](UNIT_TESTS.md) - Unit test details
- [INTEGRATION_TESTS.md](INTEGRATION_TESTS.md) - Integration details
- [E2E_TESTS.md](E2E_TESTS.md) - E2E details

---

**Test early, test often, code with confidence! ✅**
