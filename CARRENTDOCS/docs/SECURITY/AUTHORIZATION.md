# Authorization & RBAC - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 👥 User Roles

### 1. **CUSTOMER** (Penyewa Kendaraan)

- Browse & search vehicles
- Create bookings
- Make payments
- View booking history
- Leave reviews
- Manage profile

### 2. **OWNER** (Pemilik Armada)

- List & manage vehicles
- Accept/reject bookings
- View earnings
- Manage availability
- Respond to reviews
- Manage pricing

### 3. **ADMIN** (Administrator)

- View all users & vehicles
- Moderate disputes
- Manage platform settings
- View analytics
- Approve/reject documents
- Manage promotions

---

## 🔐 Permission Matrix

| Action            | Customer | Owner    | Admin |
| ----------------- | -------- | -------- | ----- |
| View vehicles     | ✅       | ✅       | ✅    |
| Search vehicles   | ✅       | ✅       | ✅    |
| List vehicles     | ❌       | ✅       | ✅    |
| Edit vehicle      | ❌       | ✅ (own) | ✅    |
| Delete vehicle    | ❌       | ✅ (own) | ✅    |
| Create booking    | ✅       | ❌       | ❌    |
| View bookings     | ✅ (own) | ✅ (own) | ✅    |
| Cancel booking    | ✅ (own) | ❌       | ✅    |
| View payments     | ✅ (own) | ✅ (own) | ✅    |
| View disputes     | ❌       | ✅ (own) | ✅    |
| Resolve disputes  | ❌       | ❌       | ✅    |
| View analytics    | ❌       | ✅ (own) | ✅    |
| Manage users      | ❌       | ❌       | ✅    |
| View all bookings | ❌       | ❌       | ✅    |

---

## 🛡️ Authorization Implementation

### Middleware Pattern

```typescript
// src/lib/auth-middleware.ts
import { NextApiRequest, NextApiResponse } from "next";

export function withAuth(handler: Handler) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = payload;
      return handler(req, res);
    } catch {
      return res.status(401).json({ error: "Invalid token" });
    }
  };
}

export function withRole(...roles: string[]) {
  return (handler: Handler) => {
    return withAuth(async (req, res) => {
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({ error: "Forbidden" });
      }
      return handler(req, res);
    });
  };
}
```

### Usage in API Route

```typescript
// src/pages/api/vehicles/index.ts
import { withRole } from "@/lib/auth-middleware";

const handler = async (req, res) => {
  if (req.method === "GET") {
    // Public - no auth needed
    const vehicles = await prisma.vehicle.findMany();
    res.json(vehicles);
  } else if (req.method === "POST") {
    // Only owners can create
    const vehicle = await prisma.vehicle.create({
      data: {
        ...req.body,
        ownerId: req.user.id, // From JWT
      },
    });
    res.json(vehicle);
  }
};

export default withRole("OWNER")(handler);
```

---

## 🔄 Ownership Checks

### Resource Ownership Validation

```typescript
// src/lib/authorization.ts
export async function checkBookingAccess(
  bookingId: string,
  userId: string,
  userRole: string,
) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { vehicle: true },
  });

  if (!booking) {
    throw new NotFoundError("Booking not found");
  }

  // Customer can only access own bookings
  if (userRole === "CUSTOMER" && booking.customerId !== userId) {
    throw new ForbiddenError("Cannot access this booking");
  }

  // Owner can access their vehicle's bookings
  if (userRole === "OWNER" && booking.vehicle.ownerId !== userId) {
    throw new ForbiddenError("Cannot access this booking");
  }

  // Admin can access all bookings
  return booking;
}
```

---

## 🚀 API Endpoint Examples

### Public Endpoint (No Auth)

```typescript
// GET /api/vehicles
// Anyone can browse vehicles
export default handler;
```

### Protected Endpoint (Auth Required)

```typescript
// POST /api/bookings
// Only authenticated users can book
export default withAuth(async (req, res) => {
  const booking = await prisma.booking.create({
    data: {
      ...req.body,
      customerId: req.user.id,
    },
  });
  res.json(booking);
});
```

### Role-Restricted Endpoint (Admin Only)

```typescript
// DELETE /api/admin/users/:id
// Only admins can delete users
export default withRole("ADMIN")(async (req, res) => {
  await prisma.user.delete({
    where: { id: req.query.id as string },
  });
  res.json({ success: true });
});
```

### Owner-Only Endpoint

```typescript
// POST /api/vehicles
// Only owners can create vehicles
export default withRole("OWNER")(async (req, res) => {
  const vehicle = await prisma.vehicle.create({
    data: {
      ...req.body,
      ownerId: req.user.id,
    },
  });
  res.json(vehicle);
});
```

---

## 🎭 Frontend Permission Checks

### Show/Hide Based on Role

```typescript
// src/components/AdminPanel.tsx
import { useAuth } from '@/contexts/AuthContext';

export function AdminPanel() {
  const { user } = useAuth();

  if (user?.role !== 'ADMIN') {
    return null; // Don't render
  }

  return (
    <div>
      {/* Admin content */}
    </div>
  );
}
```

### Route Protection

```typescript
// src/pages/admin/dashboard.tsx
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/router';

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  if (loading) return <LoadingSpinner />;

  if (!user || user.role !== 'ADMIN') {
    router.push('/'); // Redirect to home
    return null;
  }

  return <AdminContent />;
}
```

### HOC for Route Protection

```typescript
// src/components/hoc/withAdminAuth.tsx
export function withAdminAuth(Component: React.ComponentType) {
  return function AdminProtected(props: any) {
    const { user, loading } = useAuth();
    const router = useRouter();

    if (loading) return <LoadingSpinner />;
    if (!user || user.role !== 'ADMIN') {
      router.push('/');
      return null;
    }

    return <Component {...props} />;
  };
}

// Usage
export default withAdminAuth(AdminDashboard);
```

---

## 🔐 Permission Checking Logic

```typescript
// src/lib/permissions.ts
export const PERMISSIONS = {
  CUSTOMER: {
    canViewVehicles: true,
    canBookVehicle: true,
    canViewOwnBookings: true,
    canCancelOwnBooking: true,
    canCreateReview: true,
  },
  OWNER: {
    canListVehicle: true,
    canEditOwnVehicle: true,
    canDeleteOwnVehicle: true,
    canViewOwnVehicleBookings: true,
    canViewEarnings: true,
  },
  ADMIN: {
    canViewAllUsers: true,
    canViewAllVehicles: true,
    canViewAllBookings: true,
    canResolveDisputes: true,
    canManagePromotions: true,
  },
};

export function hasPermission(role: string, permission: string): boolean {
  return PERMISSIONS[role]?.[permission] ?? false;
}
```

---

## 📊 Permission Check Examples

```typescript
// Check single permission
if (hasPermission(user.role, "canBookVehicle")) {
  // Allow booking
}

// Check role
if (user.role === "ADMIN") {
  // Show admin tools
}

// Check ownership + role
if (user.role === "OWNER" && vehicle.ownerId === user.id) {
  // Allow edit
}
```

---

## 📚 Related Documentation

- [SECURITY_GUIDELINES.md](SECURITY_GUIDELINES.md) - Security overview
- [AUTHENTICATION.md](../BACKEND/AUTHENTICATION.md) - Auth implementation
- [API_SPECIFICATION.md](../BACKEND/API_SPECIFICATION.md) - API endpoints

---

**Implement fine-grained access control! 🔐**
