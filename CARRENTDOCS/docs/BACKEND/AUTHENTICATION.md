# Authentication System - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Status**: Planning

---

## Overview

Dokumen ini menjelaskan sistem autentikasi dan otorisasi CARRENT berbasis JWT dan role-based access control.

---

## 🔐 Authentication Architecture

### Authentication Flow

```
1. User Submits Credentials
   └─ Email + Password (HTTP POST)
          │
          ▼
2. Validate Input
   ├─ Email format valid?
   ├─ Password strength?
   └─ Account exists?
          │
          ▼
3. Hash & Compare Password
   ├─ Get stored hash from DB
   ├─ Compare with input
   └─ Match?
          │
      ┌───┴───┐
      │       │
    Yes       No
      │       │
      ▼       ▼
   Generate  Error 401
   JWT Token
      │
      ▼
4. Return Token to Client
   └─ Access Token (short-lived)
   └─ Refresh Token (long-lived)
          │
          ▼
5. Client Stores Tokens
   ├─ localStorage (web)
   └─ Secure storage (mobile)
          │
          ▼
6. Attach Token to Requests
   ├─ Authorization: Bearer {token}
   └─ Every API call
          │
          ▼
7. Server Verifies Token
   ├─ Valid signature?
   ├─ Not expired?
   └─ User still active?
          │
      ┌───┴───┐
      │       │
    Valid   Invalid
      │       │
      ▼       ▼
   Continue  Error 401
   Request
```

---

## 🎫 JWT Token Structure

### Token Format

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.
SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
```

### Decoded Payload

```json
{
  "sub": "user-123", // User ID
  "email": "user@example.com",
  "role": "CUSTOMER",
  "verified": true,
  "iat": 1516239022, // Issued at
  "exp": 1516325422, // Expires at (1 hour)
  "type": "access"
}
```

### Token Types

#### Access Token

- **Expiry**: 1 hour
- **Use**: API requests
- **Storage**: Memory or localStorage
- **Payload**: User ID, email, role

#### Refresh Token

- **Expiry**: 30 days
- **Use**: Get new access token
- **Storage**: Secure HTTP-only cookie
- **Payload**: User ID only

---

## 🔑 JWT Configuration

```typescript
// src/lib/jwt.ts

import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const JWT_EXPIRY = "1h";
const REFRESH_EXPIRY = "30d";

export function generateTokens(userId: string, email: string, role: string) {
  const accessToken = jwt.sign(
    {
      sub: userId,
      email,
      role,
      type: "access",
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY },
  );

  const refreshToken = jwt.sign(
    {
      sub: userId,
      type: "refresh",
    },
    JWT_SECRET,
    { expiresIn: REFRESH_EXPIRY },
  );

  return { accessToken, refreshToken };
}

export function verifyToken(token: string) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch (error) {
    return null;
  }
}

export function decodeToken(token: string) {
  return jwt.decode(token);
}
```

---

## 📝 Registration Flow

### Implementation

```typescript
// src/pages/api/auth/register.ts

import { prisma } from "@/lib/prisma";
import { hashPassword, generateTokens } from "@/lib/auth";
import { validateEmail } from "@/lib/validations";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { email, password, fullName, role } = req.body;

    // 1. Validate input
    if (!email || !password || !fullName) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: "Password too short (min 8)" });
    }

    // 2. Check email not already registered
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({ error: "Email already registered" });
    }

    // 3. Hash password
    const hashedPassword = await hashPassword(password);

    // 4. Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        role: role || "CUSTOMER",
        verified: false,
      },
    });

    // 5. Generate tokens
    const { accessToken, refreshToken } = generateTokens(
      user.id,
      user.email,
      user.role,
    );

    // 6. Set refresh token as HTTP-only cookie
    res.setHeader(
      "Set-Cookie",
      `refreshToken=${refreshToken}; HttpOnly; Max-Age=${30 * 24 * 60 * 60}`,
    );

    // 7. Return response
    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      accessToken,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Server error" });
  }
}
```

---

## 🔑 Login Flow

### Implementation

```typescript
// src/pages/api/auth/login.ts

import { prisma } from "@/lib/prisma";
import { comparePassword, generateTokens } from "@/lib/auth";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({ error: "Missing credentials" });
    }

    // 2. Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // 3. Compare password
    const passwordValid = await comparePassword(password, user.password);

    if (!passwordValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // 4. Generate tokens
    const { accessToken, refreshToken } = generateTokens(
      user.id,
      user.email,
      user.role,
    );

    // 5. Set refresh token cookie
    res.setHeader(
      "Set-Cookie",
      `refreshToken=${refreshToken}; HttpOnly; Max-Age=${30 * 24 * 60 * 60}`,
    );

    // 6. Return response
    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      accessToken,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Server error" });
  }
}
```

---

## 🔄 Token Refresh

### Implementation

```typescript
// src/pages/api/auth/refresh.ts

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // 1. Get refresh token from cookie
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ error: "No refresh token" });
    }

    // 2. Verify refresh token
    const decoded = verifyToken(refreshToken);

    if (!decoded) {
      return res.status(401).json({ error: "Invalid refresh token" });
    }

    // 3. Get user
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
    });

    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    // 4. Generate new access token
    const { accessToken } = generateTokens(user.id, user.email, user.role);

    // 5. Return new token
    return res.status(200).json({ accessToken });
  } catch (error) {
    return res.status(500).json({ error: "Server error" });
  }
}
```

---

## 🛡️ Authorization - Role-Based Access Control (RBAC)

### Role Definitions

```typescript
enum UserRole {
  CUSTOMER = "CUSTOMER", // End users renting cars
  OWNER = "OWNER", // Fleet owners
  ADMIN = "ADMIN", // Platform admins
}
```

### Permission Matrix

| Resource            | GET   | POST  | PUT   | DELETE |
| ------------------- | ----- | ----- | ----- | ------ |
| **Users Profile**   | Own   | Own   | Own   | -      |
| **Own Vehicles**    | Owner | Owner | Owner | Owner  |
| **All Vehicles**    | All   | -     | -     | -      |
| **Bookings**        | Own   | Own   | Own   | Own    |
| **All Bookings**    | Admin | Admin | Admin | Admin  |
| **Admin Dashboard** | Admin | -     | Admin | -      |
| **Users**           | Admin | Admin | Admin | Admin  |

### Authorization Middleware

```typescript
// src/lib/auth.ts

import { NextApiRequest, NextApiResponse } from "next";
import { verifyToken } from "./jwt";

export async function verifyAuth(req: NextApiRequest) {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return null;
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return null;
  }

  return decoded;
}

export async function requireAuth(req: NextApiRequest, res: NextApiResponse) {
  const user = await verifyAuth(req);

  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  return user;
}

export async function requireRole(
  req: NextApiRequest,
  res: NextApiResponse,
  requiredRoles: string[],
) {
  const user = await requireAuth(req, res);

  if (!user) {
    return null;
  }

  if (!requiredRoles.includes(user.role)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  return user;
}

// Usage in API route
export default async function handler(req, res) {
  const user = await requireRole(req, res, ["ADMIN"]);
  if (!user) return;

  // Admin-only logic here
}
```

---

## 🚪 Logout

```typescript
// src/pages/api/auth/logout.ts

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Clear refresh token cookie
    res.setHeader("Set-Cookie", "refreshToken=; HttpOnly; Max-Age=0");

    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    return res.status(500).json({ error: "Server error" });
  }
}
```

---

## 🔐 Password Hashing

```typescript
// src/lib/auth.ts

import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(
  plain: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
```

---

## 🛡️ Security Best Practices

### 1. ✅ HTTPS Only

- All requests encrypted
- Prevent man-in-the-middle

### 2. ✅ HTTP-Only Cookies

- Refresh tokens in HttpOnly cookies
- Not accessible via JavaScript
- Prevents XSS attacks

### 3. ✅ CSRF Protection

- Use SameSite cookie attribute
- Validate origin header

### 4. ✅ Rate Limiting

- Max 5 login attempts per minute
- Max 10 registration per hour per IP

### 5. ✅ Password Requirements

- Minimum 8 characters
- Mix of uppercase, lowercase, numbers, symbols

### 6. ✅ Token Expiration

- Access tokens: 1 hour
- Refresh tokens: 30 days
- Force re-authentication regularly

### 7. ✅ Input Validation

- Sanitize all inputs
- Validate email format
- Reject suspicious patterns

---

## 📊 Auth Endpoints Summary

| Endpoint           | Method | Public | Purpose              |
| ------------------ | ------ | ------ | -------------------- |
| /api/auth/register | POST   | Yes    | Create account       |
| /api/auth/login    | POST   | Yes    | Get tokens           |
| /api/auth/refresh  | POST   | Yes    | Refresh access token |
| /api/auth/logout   | POST   | No     | Clear tokens         |
| /api/auth/verify   | GET    | No     | Verify token         |

---

## 🧪 Testing

```typescript
describe("Authentication", () => {
  it("should register user successfully", async () => {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "Password123!",
        fullName: "Test User",
        role: "CUSTOMER",
      }),
    });

    expect(response.status).toBe(201);
    expect(response.body.accessToken).toBeDefined();
  });

  it("should deny access with invalid token", async () => {
    const response = await fetch("/api/vehicles", {
      headers: { Authorization: "Bearer invalid-token" },
    });

    expect(response.status).toBe(401);
  });
});
```

---

## 📚 Related Documentation

- [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md) - Backend overview
- [API_SPECIFICATION.md](API_SPECIFICATION.md) - All endpoints

---

**Next**: Read [API_SPECIFICATION.md](API_SPECIFICATION.md) for all API endpoints.
