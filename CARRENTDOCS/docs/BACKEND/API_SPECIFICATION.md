# API Specification - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Base URL**: `https://carrent.com/api`

---

## 📌 Authentication

All endpoints (except `/auth/*`) require JWT token in header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

---

## 👤 Auth Endpoints

### POST /auth/register

**Description**: Create new user account

**Request**:

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "John Doe",
  "role": "CUSTOMER"
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "token": "jwt_token..."
  }
}
```

**Status Codes**:

- 201: Created
- 400: Invalid input
- 409: Email already exists

---

### POST /auth/login

**Description**: Login user

**Request**:

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "token": "jwt_token...",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "role": "CUSTOMER"
    }
  }
}
```

**Status Codes**:

- 200: Success
- 401: Invalid credentials
- 404: User not found

---

## 🚗 Vehicle Endpoints

### GET /vehicles

**Description**: Get all vehicles (paginated, searchable)

**Query Parameters**:

```
?page=1
&limit=20
&type=sedan
&priceMin=100000
&priceMax=500000
&location=jakarta
&sort=price_asc
```

**Response**:

```json
{
  "success": true,
  "data": {
    "vehicles": [
      {
        "id": "uuid",
        "name": "Toyota Avanza",
        "type": "MPV",
        "photos": ["url1", "url2"],
        "pricePerDay": 250000,
        "location": "Jakarta",
        "rating": 4.5,
        "reviews": 12
      }
    ],
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

---

### GET /vehicles/:id

**Description**: Get vehicle details

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Toyota Avanza",
    "type": "MPV",
    "capacity": 7,
    "year": 2022,
    "color": "silver",
    "licensePlate": "B 1234 XYZ",
    "transmission": "automatic",
    "fuel": "diesel",
    "features": ["AC", "GPS", "Bluetooth"],
    "photos": ["url1", "url2"],
    "pricePerDay": 250000,
    "location": "Jakarta",
    "owner": {
      "id": "uuid",
      "name": "Budi Santoso",
      "rating": 4.8
    },
    "availability": ["2026-04-28", "2026-04-29"],
    "reviews": []
  }
}
```

---

### POST /vehicles

**Description**: Create new vehicle listing

**Authentication**: Required (OWNER role)

**Request**:

```json
{
  "name": "Toyota Avanza",
  "type": "MPV",
  "capacity": 7,
  "year": 2022,
  "licensePlate": "B 1234 XYZ",
  "pricePerDay": 250000,
  "features": ["AC", "GPS"],
  "description": "Well maintained, comfortable ride",
  "location": "Jakarta"
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Toyota Avanza",
    "status": "PENDING_APPROVAL"
  }
}
```

**Status Codes**:

- 201: Created
- 400: Invalid data
- 401: Unauthorized

---

## 📅 Booking Endpoints

### GET /bookings

**Description**: Get user's bookings

**Response**:

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "vehicleId": "uuid",
      "vehicleName": "Toyota Avanza",
      "startDate": "2026-05-01",
      "endDate": "2026-05-03",
      "status": "CONFIRMED",
      "totalPrice": 500000,
      "createdAt": "2026-04-28T10:00:00Z"
    }
  ]
}
```

---

### POST /bookings

**Description**: Create new booking

**Request**:

```json
{
  "vehicleId": "uuid",
  "startDate": "2026-05-01",
  "endDate": "2026-05-03",
  "pickupLocation": "Jakarta Airport",
  "dropoffLocation": "Hotel XYZ",
  "addOns": ["insurance_basic"]
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "booking-uuid",
    "status": "PENDING_PAYMENT",
    "totalPrice": 500000,
    "paymentUrl": "https://..."
  }
}
```

---

### PUT /bookings/:id

**Description**: Update booking status

**Request**:

```json
{
  "status": "CANCELLED"
}
```

---

## 💳 Payment Endpoints

### POST /payments

**Description**: Create payment

**Request**:

```json
{
  "bookingId": "uuid",
  "amount": 500000,
  "paymentMethod": "card"
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "transactionId": "uuid",
    "redirectUrl": "https://payment-gateway.com/..."
  }
}
```

---

### POST /payments/callback

**Description**: Payment gateway callback (webhook)

**Request** (from Midtrans):

```json
{
  "transaction_id": "uuid",
  "transaction_status": "settlement",
  "gross_amount": 500000
}
```

---

## ⭐ Review Endpoints

### POST /reviews

**Description**: Create review for booking

**Request**:

```json
{
  "bookingId": "uuid",
  "vehicleRating": 5,
  "ownerRating": 4,
  "comment": "Great vehicle and owner!",
  "photos": ["url1"]
}
```

---

### GET /reviews/vehicle/:vehicleId

**Description**: Get all reviews for a vehicle

---

## 👨‍💼 Admin Endpoints

### GET /admin/disputes

**Description**: Get open disputes

**Authentication**: Required (ADMIN role)

---

### PUT /admin/disputes/:id

**Description**: Resolve dispute

**Request**:

```json
{
  "status": "RESOLVED",
  "decision": "REFUND_CUSTOMER",
  "amount": 500000
}
```

---

## 🏥 Health Check

### GET /health

**Description**: Check API health

**Response**:

```json
{
  "status": "ok",
  "timestamp": "2026-04-28T10:00:00Z",
  "database": "connected"
}
```

---

## ⚠️ Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  }
}
```

**Common Status Codes**:

- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 429: Too Many Requests
- 500: Internal Server Error

---

## 📊 Rate Limiting

API enforces rate limiting:

- **Unauthenticated**: 10 requests/minute
- **Authenticated**: 100 requests/minute
- **Admin**: 1000 requests/minute

Headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1682419200
```

---

## 🔒 Security

- All endpoints use HTTPS
- CORS enabled for registered domains
- Input validation on all endpoints
- SQL injection prevention via Prisma
- CSRF token for state-changing requests
- JWT expires in 1 hour
- Refresh token expires in 30 days

---

## 📱 Pagination

All list endpoints support:

```
?page=1      # Page number (1-indexed)
&limit=20    # Results per page (max 100)
&sort=name   # Sort field (with -prefix for desc)
```

Response includes:

```json
{
  "data": [...],
  "pagination": {
    "total": 1000,
    "page": 1,
    "limit": 20,
    "pages": 50
  }
}
```

---

## 📚 Related Documentation

- [BACKEND/BACKEND_ARCHITECTURE.md](../BACKEND/BACKEND_ARCHITECTURE.md) - Backend design
- [TESTING/TESTING_STRATEGY.md](../TESTING/TESTING_STRATEGY.md) - API testing
- [SECURITY/SECURITY_GUIDELINES.md](../SECURITY/SECURITY_GUIDELINES.md) - Security best practices

---

**API Version**: 1.0
**Last Updated**: 28 Apr 2026
