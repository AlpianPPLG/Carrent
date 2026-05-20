# Data Protection & Privacy - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🔐 Data Protection Principles

### Core Principles

1. **Minimize**: Collect only necessary data
2. **Protect**: Encrypt sensitive data
3. **Respect**: Honor user privacy preferences
4. **Transparent**: Clear privacy policies
5. **Compliant**: Meet legal requirements (GDPR, PDPA)

---

## 📋 Data Classification

### Personal Data (High Sensitivity)

```
- Email addresses
- Phone numbers
- Home addresses
- Government ID numbers
- Driving license numbers
- Financial account information
```

### Sensitive Data (Medium Sensitivity)

```
- Booking information
- Payment history
- Review content
- Communication history
- Device information
```

### Public Data (Low Sensitivity)

```
- Vehicle listings
- Average ratings
- Public profiles (if opted-in)
- General analytics
```

---

## 🔒 Encryption Strategy

### At Rest (Database)

```typescript
// Encryption for sensitive fields
import crypto from "crypto";

const algorithm = "aes-256-cbc";
const key = Buffer.from(process.env.ENCRYPTION_KEY, "hex");

function encryptField(plaintext: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);

  let encrypted = cipher.update(plaintext, "utf8", "hex");
  encrypted += cipher.final("hex");

  return `${iv.toString("hex")}:${encrypted}`;
}

function decryptField(encrypted: string): string {
  const [iv, ciphertext] = encrypted.split(":");
  const decipher = crypto.createDecipheriv(
    algorithm,
    key,
    Buffer.from(iv, "hex"),
  );

  let decrypted = decipher.update(ciphertext, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}
```

### Fields to Encrypt

- Government IDs
- Driving license numbers
- Bank account numbers (not stored if possible)
- Phone numbers (optional)

### In Transit (HTTPS/TLS)

```
✅ All API requests use HTTPS
✅ TLS 1.2 minimum
✅ Strong cipher suites
✅ Certificate pinning for mobile apps
✅ HSTS headers enabled
```

---

## 🛡️ Password Security

### Password Requirements

```
- Minimum 12 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character
```

### Hashing & Salting

```typescript
import bcrypt from "bcryptjs";

async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12); // 12 rounds
  return bcrypt.hash(password, salt);
}

async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

### Password Storage in Database

```
❌ DON'T: Store plaintext passwords
❌ DON'T: Use simple MD5/SHA1
✅ DO: Use bcrypt with salt
✅ DO: Never log passwords
```

---

## 🔑 Authentication Security

### JWT Tokens

```typescript
// Token generation
const token = jwt.sign(
  { userId: user.id, role: user.role },
  process.env.JWT_SECRET,
  {
    expiresIn: "1h",
    algorithm: "HS256",
  },
);

// Token storage (Frontend)
localStorage.setItem("token", token); // ❌ Vulnerable to XSS

// Better: HTTP-only cookie
response.cookie("token", token, {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  maxAge: 3600000, // 1 hour
});
```

### Token Refresh Flow

```
1. User logs in → gets short-lived token + refresh token
2. Access token expires → use refresh token to get new access token
3. Refresh token stored in HTTP-only cookie
4. Access token in memory only (frontend)
```

---

## 🚨 Session Security

### Session Management

```typescript
// Kill all sessions on password change
async function resetPassword(userId: string, newPassword: string) {
  // 1. Update password
  const hashedPassword = await hashPassword(newPassword);
  await db.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  // 2. Invalidate all sessions
  await db.session.deleteMany({
    where: { userId },
  });

  // 3. Send notification
  await sendEmail({
    to: user.email,
    subject: "Password changed",
    message:
      "Your password was changed. If this was not you, please contact support.",
  });
}
```

### Session Timeout

```
- Inactive timeout: 30 minutes
- Absolute timeout: 24 hours
- "Remember me": 30 days
- Auto-logout on browser close (option)
```

---

## 🔐 Authorization & Access Control

### RBAC Implementation

```typescript
// Middleware to check permissions
const requireRole = (roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  };
};

// Usage
app.delete("/api/users/:id", requireRole(["ADMIN"]), deleteUserHandler);
```

### Ownership Checks

```typescript
// Verify user owns the resource
async function getBooking(req: Request, res: Response) {
  const booking = await db.booking.findUnique({
    where: { id: req.params.id },
  });

  if (!booking) return res.status(404).json({ error: "Not found" });

  // Check ownership
  if (booking.customerId !== req.user.id && req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Forbidden" });
  }

  res.json(booking);
}
```

---

## 🛡️ Input Validation & Sanitization

### Input Validation

```typescript
import { z } from "zod";

const emailSchema = z.string().email();
const phoneSchema = z.string().regex(/^\+?[0-9]{10,}$/);
const passwordSchema = z
  .string()
  .min(12)
  .regex(/[A-Z]/)
  .regex(/[a-z]/)
  .regex(/[0-9]/)
  .regex(/[^A-Za-z0-9]/);

// Usage
try {
  const email = emailSchema.parse(req.body.email);
} catch (error) {
  res.status(400).json({ error: "Invalid email" });
}
```

### SQL Injection Prevention

```typescript
// ❌ DON'T use string concatenation
const query = `SELECT * FROM users WHERE email = '${email}'`;

// ✅ DO use parameterized queries (Prisma handles this)
const user = await db.user.findUnique({
  where: { email },
});
```

### XSS Prevention

```jsx
// ❌ DON'T use dangerouslySetInnerHTML
<div dangerouslySetInnerHTML={{ __html: review.text }} />

// ✅ DO let React escape by default
<div>{review.text}</div>
```

---

## 🔐 CSRF Protection

### CSRF Token Implementation

```typescript
// Generate CSRF token for forms
app.get("/api/csrf-token", (req, res) => {
  const token = crypto.randomBytes(32).toString("hex");
  req.session.csrfToken = token;
  res.json({ token });
});

// Verify CSRF token on state-changing requests
const verifyCsrfToken = (req: Request, res: Response, next: NextFunction) => {
  if (["POST", "PUT", "DELETE"].includes(req.method)) {
    const token = req.headers["x-csrf-token"];
    if (token !== req.session.csrfToken) {
      return res.status(403).json({ error: "CSRF token invalid" });
    }
  }
  next();
};
```

### SameSite Cookies

```typescript
response.cookie("sessionId", sessionId, {
  sameSite: "strict", // ✅ Prevent cross-site cookies
  secure: true, // ✅ HTTPS only
  httpOnly: true, // ✅ No JavaScript access
});
```

---

## 🔍 Audit & Logging

### Log Sensitive Operations

```typescript
async function auditLog(
  userId: string,
  action: string,
  resourceType: string,
  resourceId: string,
  details?: Record<string, unknown>,
) {
  await db.auditLog.create({
    data: {
      userId,
      action, // 'CREATE', 'READ', 'UPDATE', 'DELETE'
      resourceType, // 'user', 'booking', 'payment'
      resourceId,
      details,
      timestamp: new Date(),
      ipAddress: req.ip,
    },
  });
}

// Usage
auditLog(req.user.id, "DELETE", "booking", bookingId, {
  reason: "User cancelled",
});
```

### DO NOT Log

```
❌ Passwords or password hashes
❌ Credit card numbers
❌ API keys or tokens
❌ Personally identifiable information (unless necessary)
```

---

## 🌐 GDPR Compliance

### User Rights

**1. Right to Access**

```
GET /api/users/me/data-export
Returns: All user data in JSON format
```

**2. Right to Deletion**

```
DELETE /api/users/me
- Soft-delete user account
- Anonymize personal data
- Keep transaction history for compliance
```

**3. Right to Data Portability**

```
GET /api/users/me/export-portable
Returns: User data in portable format (JSON)
```

**4. Right to Rectification**

```
PUT /api/users/me
Update personal information
```

### Consent Management

```typescript
// Explicit opt-in required
const consentSchema = z.object({
  marketing: z.boolean(),
  analytics: z.boolean(),
  thirdParty: z.boolean(),
});

await db.userConsent.create({
  userId,
  marketingEmails: consent.marketing,
  analyticsTracking: consent.analytics,
  timestamp: new Date(),
  ipAddress: req.ip,
});
```

---

## 📱 Data Protection on Mobile

### Best Practices

```
✅ Use HTTPS/TLS only
✅ Store tokens in secure storage
✅ Use device PIN/biometric for auth
✅ Disable screenshot in sensitive screens
✅ Clear clipboard after copying sensitive data
✅ Don't log sensitive data
✅ Validate SSL certificates
```

---

## 🚨 Breach Response

### If Data Breach Occurs

1. **Immediately**: Stop access, secure systems
2. **Within 24h**: Identify scope of breach
3. **Within 48h**: Notify affected users
4. **Within 72h**: Notify regulators (if required)
5. **Post-breach**: Offer credit monitoring if applicable

### Notification Template

```
Subject: Important Security Notice

Dear {{userName}},

We want to inform you that we discovered an unauthorized access
to our systems that may have affected your data.

What data was affected:
- {{dataList}}

What we're doing:
- We've secured our systems
- We're monitoring for misuse
- We're implementing additional security

What you should do:
- Change your CARRENT password
- Monitor your accounts
- Contact us if you see suspicious activity
```

---

## 🔐 Security Checklist

- [ ] All passwords hashed with bcrypt (12+ rounds)
- [ ] JWT tokens signed and verified
- [ ] HTTPS/TLS enabled for all requests
- [ ] CSRF protection implemented
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (HTML escaping)
- [ ] Rate limiting on sensitive endpoints
- [ ] Audit logging for sensitive operations
- [ ] Regular security audits scheduled
- [ ] Dependencies kept up-to-date
- [ ] Secrets stored in environment variables
- [ ] Database backups encrypted
- [ ] GDPR compliance verified

---

## 📚 Related Documentation

- [SECURITY_GUIDELINES.md](SECURITY_GUIDELINES.md)
- [AUTHORIZATION.md](AUTHORIZATION.md)

---

**Privacy is a feature! 🔐**
