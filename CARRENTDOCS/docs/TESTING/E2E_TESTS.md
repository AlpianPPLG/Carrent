# E2E Testing Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🎯 E2E Testing Overview

End-to-End (E2E) testing simulates real user interactions with the entire application from UI to database.

**Tools**: Playwright (cross-browser, fast, reliable)

---

## 🚀 Setup

### Installation

```bash
npm install -D @playwright/test
npx playwright install
```

### Configuration

**playwright.config.ts**:

```typescript
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },

  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
    {
      name: "Mobile Chrome",
      use: { ...devices["Pixel 5"] },
    },
  ],
});
```

---

## 📝 Test Structure

### Basic Test Template

```typescript
import { test, expect } from "@playwright/test";

test.describe("Vehicle Listing", () => {
  test.beforeEach(async ({ page }) => {
    // Setup before each test
    await page.goto("/vehicles");
  });

  test("should display vehicles list", async ({ page }) => {
    // Arrange: Already on page

    // Act: Perform action
    const vehicles = page.locator('[data-testid="vehicle-card"]');

    // Assert: Verify result
    await expect(vehicles).toHaveCount(12);
  });

  test("should filter vehicles by price", async ({ page }) => {
    // Setup
    await page.fill('[name="maxPrice"]', "600000");
    await page.click('button:has-text("Filter")');

    // Verify
    await expect(page).toHaveURL(/\?maxPrice=600000/);

    const vehicles = page.locator('[data-testid="vehicle-card"]');
    const count = await vehicles.count();
    expect(count).toBeLessThanOrEqual(12);
  });
});
```

---

## 🎯 Key User Flows

### Flow 1: Customer Booking Flow

```typescript
test("should complete booking flow", async ({ page }) => {
  // 1. Navigate to vehicles
  await page.goto("/vehicles");

  // 2. Search for vehicle
  await page.fill('[placeholder="Search..."]', "Toyota");
  await page.click('button:has-text("Search")');
  await expect(page.locator('[data-testid="vehicle-card"]')).toBeTruthy();

  // 3. View vehicle details
  await page.click('[data-testid="vehicle-card"]');
  await expect(page).toHaveURL(/\/vehicles\/\d+/);

  // 4. Fill booking form
  await page.fill('[name="pickupDate"]', "2024-02-15");
  await page.fill('[name="dropoffDate"]', "2024-02-20");

  // 5. Proceed to checkout
  await page.click('button:has-text("Book Now")');
  await expect(page).toHaveURL(/booking.*review/);

  // 6. Complete payment
  await page.click('button:has-text("Proceed to Payment")');

  // Verify booking created
  await expect(page).toHaveURL(/booking-confirmation/);
  const confirmationNumber = await page.textContent(
    '[data-testid="confirmation-number"]',
  );
  expect(confirmationNumber).toBeTruthy();
});
```

### Flow 2: Owner Vehicle Listing

```typescript
test("should allow owner to list vehicle", async ({ page, browser }) => {
  // Login as owner
  const context = await browser.newContext();
  const ownerPage = await context.newPage();

  await ownerPage.goto("/login");
  await ownerPage.fill('[name="email"]', "owner@test.com");
  await ownerPage.fill('[name="password"]', "TestPassword123!");
  await ownerPage.click('button:has-text("Login")');

  // Verify logged in
  await expect(ownerPage).toHaveURL(/dashboard/);

  // Navigate to vehicle listing
  await ownerPage.click('a:has-text("My Vehicles")');

  // Add new vehicle
  await ownerPage.click('button:has-text("Add Vehicle")');

  // Fill vehicle form
  await ownerPage.fill('[name="brand"]', "Toyota");
  await ownerPage.fill('[name="model"]', "Fortuner");
  await ownerPage.fill('[name="dailyPrice"]', "500000");

  // Upload image
  await ownerPage.setInputFiles('[name="images"]', "test-image.jpg");

  // Submit
  await ownerPage.click('button:has-text("Save Vehicle")');

  // Verify success
  await expect(ownerPage).toHaveURL(/vehicles/);
  await expect(
    ownerPage.locator("text=Vehicle added successfully"),
  ).toBeTruthy();
});
```

### Flow 3: Leave Review

```typescript
test("should allow customer to leave review", async ({ page }) => {
  // Assume logged in and completed booking

  // Navigate to completed bookings
  await page.goto("/dashboard/bookings?status=completed");

  // Click review button
  await page.click('[data-testid="booking-review-btn"]');

  // Fill review
  await page.fill('[name="rating"]', "5");
  await page.fill('[name="title"]', "Great service!");
  await page.fill(
    '[name="comment"]',
    "The vehicle was clean and driver was friendly.",
  );

  // Submit review
  await page.click('button:has-text("Submit Review")');

  // Verify
  await expect(page.locator("text=Review posted successfully")).toBeTruthy();
});
```

---

## 🧪 Authentication Tests

### Login Flow

```typescript
test.describe("Authentication", () => {
  test("should login with valid credentials", async ({ page }) => {
    await page.goto("/login");

    await page.fill('[name="email"]', "user@test.com");
    await page.fill('[name="password"]', "TestPassword123!");
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/dashboard/);
    await expect(page.locator("text=Welcome, User")).toBeTruthy();
  });

  test("should show error for invalid credentials", async ({ page }) => {
    await page.goto("/login");

    await page.fill('[name="email"]', "wrong@test.com");
    await page.fill('[name="password"]', "WrongPassword123!");
    await page.click('button[type="submit"]');

    await expect(page.locator('[role="alert"]')).toContainText(
      "Invalid credentials",
    );
  });

  test("should persist session across page refresh", async ({ page }) => {
    // Login
    await page.goto("/login");
    await page.fill('[name="email"]', "user@test.com");
    await page.fill('[name="password"]', "TestPassword123!");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/dashboard/);

    // Refresh
    await page.reload();

    // Should still be logged in
    await expect(page).toHaveURL(/dashboard/);
    await expect(page.locator("text=Welcome, User")).toBeTruthy();
  });

  test("should logout", async ({ page }) => {
    // Login first
    await loginAsUser(page);

    // Logout
    await page.click('button[aria-label="User menu"]');
    await page.click("text=Logout");

    // Verify logged out
    await expect(page).toHaveURL(/login/);
  });
});
```

---

## 🧩 Common Test Patterns

### Wait for Navigation

```typescript
// Wait for URL change
await Promise.all([
  page.waitForURL("**/dashboard"),
  page.click('button:has-text("Login")'),
]);

// Wait for element
await page.waitForSelector('[data-testid="booking-card"]');
```

### API Mocking

```typescript
test("should handle API errors gracefully", async ({ page }) => {
  // Mock API error
  await page.route("/api/vehicles", (route) => {
    route.abort("failed");
  });

  await page.goto("/vehicles");

  // Verify error message
  await expect(page.locator("text=Failed to load vehicles")).toBeTruthy();
});
```

### Data Fixtures

```typescript
test.beforeAll(async ({ browser }) => {
  // Setup test data
  const response = await fetch("http://localhost:3000/api/test/setup", {
    method: "POST",
    body: JSON.stringify({ scenario: "complete-booking" }),
  });
});
```

---

## 📊 Test Execution

### Run All Tests

```bash
npx playwright test
```

### Run Specific Test

```bash
npx playwright test vehicle.spec.ts
npx playwright test -g "booking"  # By test name
```

### Debug Mode

```bash
npx playwright test --debug
```

### UI Mode

```bash
npx playwright test --ui
```

### Generate Report

```bash
npx playwright test
npx playwright show-report
```

---

## 🎯 Best Practices

### DO

```typescript
// ✅ Use test IDs
<div data-testid="vehicle-card">

// ✅ Wait for specific element
await page.waitForSelector('[data-testid="loading"]', { state: 'hidden' });

// ✅ Use page objects for DRY
const vehiclesPage = new VehiclesPage(page);
await vehiclesPage.search('Toyota');

// ✅ Isolate tests
test.beforeEach(async ({ page }) => {
  // Setup
});

// ✅ Meaningful assertions
expect(count).toBe(12);
```

### DON'T

```typescript
// ❌ Hardcode selectors
page.click("button");

// ❌ Sleep/timeout
await page.waitForTimeout(5000);

// ❌ Shared state between tests
sharedData.bookingId = id;

// ❌ Vague assertions
expect(result).toBeTruthy();
```

---

## 🔍 Debugging

### View Trace

```typescript
// In config
trace: 'on-first-retry'

// After run
npx playwright show-trace trace.zip
```

### Screenshots

```typescript
await page.screenshot({ path: "screenshot.png" });
```

### Console Output

```typescript
page.on("console", (msg) => console.log(msg.text()));
```

---

## 🚀 CI/CD Integration

### GitHub Actions

```yaml
name: E2E Tests

on: [push]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18

      - run: npm install
      - run: npx playwright install --with-deps
      - run: npm run build
      - run: npx playwright test

      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## 📚 Related Documentation

- [TESTING_STRATEGY.md](../TESTING/TESTING_STRATEGY.md)
- [TESTING_DETAILED.md](../TESTING/TESTING_DETAILED.md)

---

**Test from user perspective! 🎭**
