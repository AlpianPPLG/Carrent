# Feature 2: Booking System

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📋 Overview

**Feature**: Vehicle Booking System  
**Priority**: P0 (Must have)  
**Phase**: 1 (MVP)  
**Time Estimate**: 2 weeks

### Description

Customers can search, book, and manage vehicle rentals. Includes availability checking, payment processing, and booking status tracking.

---

## 🎯 User Stories

### Story 2.1: Search Available Vehicles

**As a** Customer  
**I want to** search for available vehicles  
**So that** I can find a car to rent

**Acceptance Criteria**:

- [ ] Enter pickup & dropoff dates
- [ ] See available vehicles
- [ ] Filter by price, type, features
- [ ] See vehicle details & rating
- [ ] Click to view more details

**API Endpoint**: `GET /api/vehicles/search`

```typescript
// Request
{
  pickupDate: "2024-02-01",
  dropoffDate: "2024-02-05",
  pickupLocation: "Jakarta Pusat",
  type: "SUV",
  maxPrice: 1000000
}

// Response
{
  vehicles: [
    {
      id: "v-1",
      brand: "Toyota",
      model: "Fortuner",
      dailyPrice: 500000,
      availableDays: 365,
      rating: 4.5
    }
  ]
}
```

### Story 2.2: Create Booking

**As a** Customer  
**I want to** book a vehicle  
**So that** I can rent it

**Acceptance Criteria**:

- [ ] Select vehicle
- [ ] Choose dates & location
- [ ] See total price
- [ ] Proceed to payment
- [ ] Get booking confirmation

**API Endpoint**: `POST /api/bookings`

```typescript
// Request
{
  vehicleId: "v-1",
  pickupDate: "2024-02-01",
  dropoffDate: "2024-02-05",
  pickupLocation: "Jakarta Pusat",
  dropoffLocation: "Jakarta Selatan"
}

// Response
{
  id: "booking-123",
  status: "PENDING_PAYMENT",
  totalPrice: 2500000,
  paymentUrl: "https://midtrans.com/..."
}
```

### Story 2.3: Track Booking Status

**As a** Customer  
**I want to** track my booking status  
**So that** I know when my car is ready

**Acceptance Criteria**:

- [ ] See booking timeline
- [ ] See current status
- [ ] See vehicle details
- [ ] See owner contact info
- [ ] Cancel if allowed

**API Endpoint**: `GET /api/bookings/:bookingId`

---

## 🗄️ Database Schema

```sql
CREATE TABLE bookings (
  id VARCHAR(36) PRIMARY KEY,
  customerId VARCHAR(36) NOT NULL,
  vehicleId VARCHAR(36) NOT NULL,
  ownerId VARCHAR(36) NOT NULL,
  status ENUM('PENDING_PAYMENT', 'CONFIRMED', 'ACTIVE', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING_PAYMENT',
  pickupDate DATE NOT NULL,
  dropoffDate DATE NOT NULL,
  pickupLocation VARCHAR(100) NOT NULL,
  dropoffLocation VARCHAR(100) NOT NULL,
  totalPrice INT NOT NULL,
  dailyPrice INT NOT NULL,
  rentalDays INT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (customerId) REFERENCES users(id),
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id),
  FOREIGN KEY (ownerId) REFERENCES users(id),
  INDEX idx_customerId (customerId),
  INDEX idx_vehicleId (vehicleId),
  INDEX idx_status (status),
  INDEX idx_pickupDate (pickupDate)
);

CREATE TABLE booking_history (
  id VARCHAR(36) PRIMARY KEY,
  bookingId VARCHAR(36) NOT NULL,
  status ENUM('PENDING_PAYMENT', 'CONFIRMED', 'ACTIVE', 'COMPLETED', 'CANCELLED') NOT NULL,
  changedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  notes VARCHAR(255),

  FOREIGN KEY (bookingId) REFERENCES bookings(id) ON DELETE CASCADE,
  INDEX idx_bookingId (bookingId)
);
```

---

## 🔄 Booking Workflow

```
PENDING_PAYMENT
  ↓ (Payment successful)
CONFIRMED
  ↓ (Rental start date)
ACTIVE
  ↓ (Rental end date)
COMPLETED
  ↓ (Optional)
  └→ CANCELLED (if before payment)
```

---

## 🔌 API Endpoints

### Search Available Vehicles

```
GET /api/vehicles/search?pickupDate=2024-02-01&dropoffDate=2024-02-05

Response:
{
  vehicles: [
    {
      id: "v-1",
      brand: "Toyota",
      dailyPrice: 500000,
      totalPrice: 2500000,
      rating: 4.5
    }
  ]
}
```

### Create Booking

```
POST /api/bookings
Auth: Bearer {token}

Request:
{
  vehicleId: "v-1",
  pickupDate: "2024-02-01",
  dropoffDate: "2024-02-05",
  pickupLocation: "Jakarta Pusat"
}

Response:
{
  id: "b-1",
  status: "PENDING_PAYMENT",
  totalPrice: 2500000,
  paymentLink: "https://midtrans.link/..."
}
```

### Get Booking Details

```
GET /api/bookings/:bookingId
Auth: Bearer {token}

Response:
{
  id: "b-1",
  status: "CONFIRMED",
  vehicle: { id: "v-1", brand: "Toyota" },
  owner: { id: "o-1", name: "PT Rentcar Jaya", phone: "08..." },
  pickupDate: "2024-02-01",
  dropoffDate: "2024-02-05",
  totalPrice: 2500000,
  timeline: [
    { date: "2024-01-01", status: "PENDING_PAYMENT" },
    { date: "2024-01-01", status: "CONFIRMED" }
  ]
}
```

### List My Bookings

```
GET /api/bookings?status=ACTIVE&page=1&limit=10
Auth: Bearer {token}

Response:
{
  data: [...],
  total: 15,
  page: 1
}
```

### Cancel Booking

```
DELETE /api/bookings/:bookingId
Auth: Bearer {token}

Response: { success: true, refundAmount: 2500000 }
```

---

## 💳 Payment Integration

### Midtrans Integration

```typescript
import { Midtrans } from "@midtrans/nodejs-client";

const midtrans = new Midtrans({
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
  isProduction: process.env.NODE_ENV === "production",
});

// Create transaction
const result = await midtrans.snap.createTransaction({
  transaction_details: {
    order_id: booking.id,
    gross_amount: booking.totalPrice,
  },
  customer_details: {
    email: customer.email,
    phone: customer.phone,
  },
});

// Returns: { redirect_url: "https://app.midtrans.com/..." }
```

### Payment Status Webhook

```typescript
app.post("/api/payments/webhook", (req, res) => {
  const { order_id, transaction_status } = req.body;

  if (transaction_status === "settlement") {
    // Mark booking as CONFIRMED
    await booking.update({ status: "CONFIRMED" });
    // Send notification
  } else if (transaction_status === "pending") {
    // Keep as PENDING_PAYMENT
  } else if (["cancel", "deny", "expire"].includes(transaction_status)) {
    // Cancel booking
    await booking.update({ status: "CANCELLED" });
  }
});
```

---

## 🎨 Frontend Components

### BookingForm

```typescript
export function BookingForm({ vehicle }: { vehicle: Vehicle }) {
  const [dates, setDates] = useState();
  const [totalPrice, setTotalPrice] = useState(0);

  const handleCalculatePrice = (pickupDate, dropoffDate) => {
    const days = calculateDays(pickupDate, dropoffDate);
    setTotalPrice(vehicle.dailyPrice * days);
  };

  return (
    <form>
      <DatePicker
        label="Pickup Date"
        onChange={(date) => {
          setDates({ ...dates, pickup: date });
          handleCalculatePrice(date, dates?.dropoff);
        }}
      />
      <DatePicker
        label="Dropoff Date"
        onChange={(date) => {
          setDates({ ...dates, dropoff: date });
          handleCalculatePrice(dates?.pickup, date);
        }}
      />
      <p className="price">Total: IDR {formatCurrency(totalPrice)}</p>
      <Button onClick={handleBooking}>Proceed to Payment</Button>
    </form>
  );
}
```

### BookingCard

```typescript
export function BookingCard({ booking }: { booking: Booking }) {
  return (
    <div className="card">
      <h3>{booking.vehicle.brand} {booking.vehicle.model}</h3>
      <p>Status: <Badge>{booking.status}</Badge></p>
      <p>📅 {formatDate(booking.pickupDate)} - {formatDate(booking.dropoffDate)}</p>
      <p>💰 IDR {formatCurrency(booking.totalPrice)}</p>
      <p>👤 {booking.owner.name}</p>
      {booking.status === 'PENDING_PAYMENT' && (
        <Button>Complete Payment</Button>
      )}
    </div>
  );
}
```

---

## 🧪 Test Cases

### Unit Tests

```typescript
describe("Booking Service", () => {
  it("should calculate correct total price", () => {
    const price = calculateBookingPrice(500000, 5);
    expect(price).toBe(2500000);
  });

  it("should validate dates", () => {
    expect(() => validateDates("2024-02-05", "2024-02-01")).toThrow();
  });
});
```

### Integration Tests

```typescript
describe("Booking API", () => {
  it("should create booking with payment pending", async () => {
    // Create booking
    const response = await request.post("/api/bookings").send(data);
    expect(response.status).toBe(201);
    expect(response.body.status).toBe("PENDING_PAYMENT");
  });
});
```

---

## ⚠️ Business Rules

- Pickup date must be >= today
- Dropoff date must be > pickup date
- Cannot book if vehicle not available
- Cannot overlap with existing bookings
- Payment must be completed within 24 hours
- Can cancel if not yet confirmed

---

## 📊 Success Metrics

| Metric                        | Target |
| ----------------------------- | ------ |
| Booking Creation Success Rate | > 98%  |
| Payment Processing Latency    | < 3s   |
| Search Response Time          | < 1s   |
| Payment Success Rate          | > 95%  |

---

## 🚀 Implementation Roadmap

**Week 1**:

- [ ] Backend: Database & availability logic
- [ ] Backend: API endpoints & validation
- [ ] Payment: Midtrans integration

**Week 2**:

- [ ] Frontend: Booking form & search
- [ ] Frontend: Booking list & details
- [ ] Testing & QA

---

**Ready to book! 🎫**
