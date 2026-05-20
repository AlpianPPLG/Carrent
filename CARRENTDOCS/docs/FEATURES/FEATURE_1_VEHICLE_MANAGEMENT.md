# Feature 1: Vehicle Management System

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📋 Overview

**Feature**: Vehicle Management System  
**Priority**: P0 (Must have)  
**Phase**: 1 (MVP)  
**Time Estimate**: 2 weeks

### Description

Fleet owners can list, manage, and maintain their vehicle inventory for rental. Includes vehicle details, pricing, availability calendar, and maintenance tracking.

---

## 🎯 User Stories

### Story 1.1: Fleet Owner adds Vehicle

**As a** Fleet Owner  
**I want to** list a new vehicle  
**So that** customers can rent it

**Acceptance Criteria**:

- [ ] Fill form with vehicle details
- [ ] Upload vehicle photos
- [ ] Set pricing (daily/weekly/monthly)
- [ ] See vehicle in listings
- [ ] Get success confirmation

**API Endpoint**: `POST /api/vehicles`

```typescript
// Request
{
  type: "SUV",
  brand: "Toyota",
  model: "Fortuner",
  year: 2023,
  licensePlate: "B 1234 AB",
  dailyPrice: 500000,
  weeklyPrice: 3000000,
  monthlyPrice: 10000000,
  features: ["AC", "Power Steering", "ABS"],
  images: ["url1", "url2"]
}

// Response
{
  id: "vehicle-123",
  ownerId: "owner-123",
  status: "ACTIVE",
  createdAt: "2024-01-15T10:00:00Z"
}
```

### Story 1.2: View Vehicle Details

**As a** Fleet Owner  
**I want to** view my vehicle details  
**So that** I can verify information

**Acceptance Criteria**:

- [ ] See all vehicle info
- [ ] See pricing
- [ ] See booking history
- [ ] See ratings/reviews
- [ ] Edit button available

**API Endpoint**: `GET /api/vehicles/:vehicleId`

### Story 1.3: Edit Vehicle Information

**As a** Fleet Owner  
**I want to** edit vehicle information  
**So that** I can keep info up-to-date

**Acceptance Criteria**:

- [ ] Edit vehicle details
- [ ] Update pricing
- [ ] Update features
- [ ] Upload new photos
- [ ] Save changes

**API Endpoint**: `PUT /api/vehicles/:vehicleId`

---

## 🗄️ Database Schema

```sql
CREATE TABLE vehicles (
  id VARCHAR(36) PRIMARY KEY,
  ownerId VARCHAR(36) NOT NULL,
  type ENUM('SUV', 'Sedan', 'MPV', 'Truck'),
  brand VARCHAR(50) NOT NULL,
  model VARCHAR(50) NOT NULL,
  year INT NOT NULL,
  licensePlate VARCHAR(20) UNIQUE NOT NULL,
  dailyPrice INT NOT NULL,
  weeklyPrice INT,
  monthlyPrice INT,
  status ENUM('ACTIVE', 'INACTIVE', 'MAINTENANCE') DEFAULT 'ACTIVE',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME ON UPDATE CURRENT_TIMESTAMP,
  deletedAt DATETIME NULL,

  FOREIGN KEY (ownerId) REFERENCES users(id),
  INDEX idx_ownerId (ownerId),
  INDEX idx_status (status)
);

CREATE TABLE vehicle_features (
  id VARCHAR(36) PRIMARY KEY,
  vehicleId VARCHAR(36) NOT NULL,
  feature VARCHAR(50) NOT NULL,

  FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON DELETE CASCADE,
  UNIQUE KEY unique_vehicle_feature (vehicleId, feature)
);

CREATE TABLE vehicle_images (
  id VARCHAR(36) PRIMARY KEY,
  vehicleId VARCHAR(36) NOT NULL,
  imageUrl VARCHAR(255) NOT NULL,
  position INT DEFAULT 0,

  FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON DELETE CASCADE,
  INDEX idx_vehicleId (vehicleId)
);
```

---

## 🔌 API Endpoints

### List Vehicles (Public)

```
GET /api/vehicles
Query: ?page=1&limit=10&type=SUV&minPrice=0&maxPrice=1000000&search=Toyota

Response:
{
  data: [
    {
      id: "v-1",
      brand: "Toyota",
      model: "Fortuner",
      dailyPrice: 500000,
      images: ["url1", "url2"],
      rating: 4.5,
      reviewCount: 120
    }
  ],
  total: 234,
  page: 1
}
```

### Create Vehicle (Owner only)

```
POST /api/vehicles
Auth: Bearer {token}

Request:
{
  type: "SUV",
  brand: "Toyota",
  model: "Fortuner",
  year: 2023,
  licensePlate: "B 1234 AB",
  dailyPrice: 500000,
  features: ["AC", "GPS"]
}

Response: { id: "v-1", status: "ACTIVE" }
```

### Get Vehicle Details (Public)

```
GET /api/vehicles/:vehicleId

Response:
{
  id: "v-1",
  brand: "Toyota",
  model: "Fortuner",
  owner: {
    id: "o-1",
    name: "PT Rentcar Jaya",
    phone: "081234567890"
  },
  pricing: {
    daily: 500000,
    weekly: 3000000,
    monthly: 10000000
  },
  features: ["AC", "GPS", "USB"],
  images: ["url1", "url2"],
  rating: 4.5,
  reviewCount: 120
}
```

### Update Vehicle (Owner only)

```
PUT /api/vehicles/:vehicleId
Auth: Bearer {token}

Request: { type: "SUV", dailyPrice: 550000 }
Response: { id: "v-1", updatedAt: "..." }
```

### Delete Vehicle (Owner only)

```
DELETE /api/vehicles/:vehicleId
Auth: Bearer {token}

Response: { success: true }
```

---

## 🎨 Frontend Components

### VehicleForm

```typescript
interface VehicleFormProps {
  vehicle?: Vehicle;
  onSubmit: (data: VehicleData) => Promise<void>;
  isLoading?: boolean;
}

export function VehicleForm({ vehicle, onSubmit }: VehicleFormProps) {
  return (
    <form onSubmit={...}>
      <Input label="Brand" name="brand" required />
      <Input label="Model" name="model" required />
      <Input label="Daily Price" name="dailyPrice" type="number" required />
      <MultiSelect label="Features" options={FEATURES} />
      <ImageUpload label="Photos" multiple />
      <Button type="submit">Save Vehicle</Button>
    </form>
  );
}
```

### VehicleCard

```typescript
interface VehicleCardProps {
  vehicle: Vehicle;
  onRent?: () => void;
}

export function VehicleCard({ vehicle, onRent }: VehicleCardProps) {
  return (
    <div className="card">
      <img src={vehicle.images[0]} />
      <h3>{vehicle.brand} {vehicle.model}</h3>
      <p className="price">IDR {formatCurrency(vehicle.dailyPrice)}/hari</p>
      <div className="rating">⭐ {vehicle.rating}</div>
      <Button onClick={onRent}>Rent Now</Button>
    </div>
  );
}
```

---

## 🧪 Test Cases

### Unit Tests

```typescript
describe('Vehicle Service', () => {
  it('should create vehicle with valid data', async () => {
    const data = { brand: 'Toyota', model: 'Fortuner', ... };
    const result = await vehicleService.create(data, ownerId);
    expect(result.id).toBeDefined();
  });

  it('should not allow duplicate license plates', async () => {
    // Arrange: existing vehicle
    // Act: create with same license plate
    // Assert: throws error
  });
});
```

### Integration Tests

```typescript
describe("Vehicle API", () => {
  it("should list vehicles with pagination", async () => {
    // Arrange: create 15 vehicles
    // Act: GET /api/vehicles?page=1&limit=10
    // Assert: returns 10 items, total: 15
  });
});
```

---

## ⚠️ Constraints & Considerations

### Business Rules

- License plate must be unique
- Price must be > 0
- Vehicle can only be managed by owner
- Cannot delete vehicle with active bookings

### Technical Constraints

- Max 10 images per vehicle
- Image size < 5MB each
- Supported formats: JPG, PNG, WebP

---

## 📊 Success Metrics

| Metric                      | Target  |
| --------------------------- | ------- |
| Vehicle Upload Success Rate | > 95%   |
| Average Page Load Time      | < 2s    |
| Photo Upload Latency        | < 5s    |
| Search Response Time        | < 500ms |
| API Error Rate              | < 1%    |

---

## 🚀 Implementation Roadmap

**Week 1**:

- [ ] Backend: Database schema, API endpoints
- [ ] Backend: Validation & error handling
- [ ] Frontend: Vehicle form component

**Week 2**:

- [ ] Frontend: Vehicle card & listing
- [ ] Frontend: Details page
- [ ] Testing: Unit & integration tests
- [ ] Testing: Manual testing & QA

---

## 📚 Related Documentation

- [API_SPECIFICATION.md](../BACKEND/API_SPECIFICATION.md) - Full API spec
- [TESTING_STRATEGY.md](../TESTING/TESTING_STRATEGY.md) - Testing guide
- [COMPONENT_LIBRARY.md](../FRONTEND/COMPONENT_LIBRARY.md) - UI components

---

**Time to list vehicles! 🚗**
