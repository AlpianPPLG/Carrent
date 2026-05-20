# Coding Standards - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🎯 Overview

Panduan coding standards untuk menjaga konsistensi, readability, dan maintainability kode CARRENT.

---

## 📝 Naming Conventions

### Variables & Functions

```typescript
// ✅ Good
const userEmail = "user@example.com";
const isActive = true;
const maxRetries = 3;

function fetchUserById(id: string) {}
function isValidEmail(email: string): boolean {}

// ❌ Bad
const user_email = "user@example.com";
const UserEmail = "user@example.com";
const getuser = () => {};
const valid = true; // unclear what's valid
```

### React Components

```typescript
// ✅ Good
export function UserProfile() {}
export function BookingCard() {}
export function useAuth() {}

// ❌ Bad
export function user_profile() {}
export function userprofile() {}
export function bookingcard() {}
```

### Constants

```typescript
// ✅ Good
const MAX_RETRIES = 3;
const DEFAULT_TIMEOUT = 5000;
const API_BASE_URL = "https://api.example.com";

// ❌ Bad
const maxRetries = 3; // should be UPPERCASE
const base_url = "https://api.example.com";
```

---

## 📐 File Structure

```
src/
├── components/
│   ├── atoms/
│   │   ├── Button.tsx       # Component
│   │   ├── Button.test.tsx  # Tests
│   │   └── index.ts         # Exports
│   ├── molecules/
│   ├── organisms/
│   └── layouts/
│
├── pages/
│   ├── _app.tsx
│   ├── index.tsx
│   └── api/
│       ├── vehicles/
│       │   ├── index.ts     # POST, GET
│       │   └── [id].ts      # GET, PUT, DELETE
│       └── health.ts
│
├── lib/
│   ├── api-client.ts
│   ├── auth.ts
│   └── validations.ts
│
├── types/
│   ├── user.ts
│   └── vehicle.ts
│
└── styles/
    └── globals.css
```

---

## 🎨 Code Style

### TypeScript

```typescript
// ✅ Type everything
interface User {
  id: string;
  email: string;
  role: "CUSTOMER" | "OWNER" | "ADMIN";
}

type ApiResponse<T> =
  | {
      data: T;
      error: null;
    }
  | {
      data: null;
      error: string;
    };

function getUser(id: string): Promise<User | null> {
  // implementation
}

// ❌ Avoid any
function getUser(id: any): any {}
```

### React Components

```typescript
// ✅ Functional components with hooks
interface ButtonProps {
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}

export function Button({
  variant = 'primary',
  onClick,
  children,
  disabled = false,
}: ButtonProps) {
  return (
    <button
      className={`btn btn-${variant}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

// ❌ Don't use class components
class Button extends React.Component { }
```

### Error Handling

```typescript
// ✅ Proper error handling
try {
  const response = await fetch("/api/users");
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data = await response.json();
  return data;
} catch (error) {
  console.error("Failed to fetch users:", error);
  throw error;
}

// ❌ Ignore errors
const response = await fetch("/api/users");
const data = await response.json();
```

---

## 🧪 Testing

### Unit Test Format

```typescript
describe("calculateTotal", () => {
  it("should calculate correct total for multiple items", () => {
    const items = [
      { price: 100, quantity: 2 },
      { price: 50, quantity: 3 },
    ];
    const total = calculateTotal(items);
    expect(total).toBe(350);
  });

  it("should handle empty items array", () => {
    const total = calculateTotal([]);
    expect(total).toBe(0);
  });

  it("should throw error for invalid input", () => {
    expect(() => calculateTotal(null)).toThrow();
  });
});
```

---

## 📝 Comments & Documentation

### Good Comments

```typescript
// ✅ Explain WHY, not WHAT
// Retry with exponential backoff because the API is rate-limited
async function fetchWithRetry(url: string) {
  let retries = 0;
  let delay = 1000;

  while (retries < MAX_RETRIES) {
    try {
      return await fetch(url);
    } catch (error) {
      retries++;
      await new Promise((resolve) => setTimeout(resolve, delay));
      delay *= 2; // Exponential backoff
    }
  }
}

// ✅ Document complex logic
/**
 * Calculates the optimal booking price based on:
 * - Base vehicle price per day
 * - Number of days
 * - Dynamic pricing (peak season multiplier)
 * - User loyalty discount
 *
 * @param vehicleId - The vehicle ID
 * @param startDate - Booking start date
 * @param endDate - Booking end date
 * @returns Calculated total price
 */
function calculateBookingPrice(
  vehicleId: string,
  startDate: Date,
  endDate: Date,
): number {
  // implementation
}
```

### Bad Comments

```typescript
// ❌ Obvious comments that repeat code
let count = 0; // Initialize count to zero
if (user) {
  // Check if user exists
  // do something
}

// ❌ Outdated comments
function processPayment() {
  // TODO: This is temporary, will refactor soon (written 2 years ago!)
  // ...
}
```

---

## 🚫 Code Smells to Avoid

### Large Functions

```typescript
// ❌ Too large
function processBooking(booking, payment, user) {
  // 200 lines of logic...
}

// ✅ Break into smaller functions
function validateBooking(booking) {}
function processPayment(payment) {}
function sendConfirmation(user, booking) {}
function completeBooking(booking, payment, user) {
  validateBooking(booking);
  processPayment(payment);
  sendConfirmation(user, booking);
}
```

### Deeply Nested Code

```typescript
// ❌ Deep nesting
function checkUser(id) {
  if (id) {
    const user = getUser(id);
    if (user) {
      if (user.isActive) {
        if (user.role === "ADMIN") {
          // do something
        }
      }
    }
  }
}

// ✅ Use early returns (guard clauses)
function checkUser(id) {
  if (!id) return;

  const user = getUser(id);
  if (!user || !user.isActive) return;
  if (user.role !== "ADMIN") return;

  // do something
}
```

### Duplicate Code

```typescript
// ❌ Duplicated logic
function getUsersFromAPI() {
  try {
    const response = await fetch("/api/users");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(error);
    return [];
  }
}

function getVehiclesFromAPI() {
  try {
    const response = await fetch("/api/vehicles");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(error);
    return [];
  }
}

// ✅ Extract to reusable function
async function fetchData<T>(endpoint: string): Promise<T[]> {
  try {
    const response = await fetch(endpoint);
    return await response.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

const users = await fetchData<User>("/api/users");
const vehicles = await fetchData<Vehicle>("/api/vehicles");
```

---

## 🛠️ Tools & Formatting

### ESLint Configuration

```javascript
// .eslintrc.json
{
  "extends": ["next/core-web-vitals"],
  "rules": {
    "no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "no-console": ["warn", { "allow": ["warn", "error"] }],
    "prefer-const": "error",
    "eqeqeq": ["error", "always"],
    "react-hooks/rules-of-hooks": "error"
  }
}
```

### Prettier Configuration

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2
}
```

### Commands

```bash
npm run lint        # Check for lint errors
npm run lint:fix    # Fix lint errors
npm run format      # Format code
npm run type-check  # TypeScript check
```

---

## ✅ Code Review Checklist

Before submitting PR:

- ✅ No console.log in production code
- ✅ All functions typed
- ✅ Error handling in place
- ✅ No code duplication
- ✅ Tests written
- ✅ Comments updated
- ✅ Variable names clear
- ✅ No magic numbers
- ✅ Functions <50 lines
- ✅ Follows naming conventions

---

## 📚 Related Documentation

- [GIT_WORKFLOW.md](GIT_WORKFLOW.md) - Git workflow
- [CODE_REVIEW.md](CODE_REVIEW.md) - Review guidelines

---

**Follow these standards to keep CARRENT code clean and maintainable!**
