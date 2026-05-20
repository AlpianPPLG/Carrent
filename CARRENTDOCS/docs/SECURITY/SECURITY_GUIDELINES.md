# Security Guidelines - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🛡️ Security Overview

CARRENT mengikuti OWASP Top 10 dan best practices keamanan modern untuk melindungi data user dan sistem.

---

## 🔐 Authentication & Authorization

### Password Requirements

```typescript
// Minimum 12 characters
// Minimum 1 uppercase letter
// Minimum 1 number
// Minimum 1 special character

const passwordRegex =
  /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{12,}$/;
```

### JWT Token Security

```typescript
// Token configuration
const JWT_EXPIRY = 3600; // 1 hour
const REFRESH_EXPIRY = 2592000; // 30 days
const JWT_SECRET = process.env.JWT_SECRET;

// HTTPS only
// HTTP-only cookies
// Secure flag for cookies
// SameSite attribute
```

### Session Management

```
Login → Access Token (1 hour) + Refresh Token (30 days)
  ↓
Token Expiry → Refresh Endpoint
  ↓
New Access Token + Same Refresh Token
  ↓
Logout → Clear Tokens (both frontend & backend)
```

---

## 🚫 OWASP Top 10 Mitigation

### 1. Injection (SQL, NoSQL)

✅ **Prevention**:

- ✅ Use Prisma ORM (parameterized queries)
- ✅ Validate all inputs with Zod
- ✅ Never concatenate user input into queries

```typescript
// ✅ Good
const user = await prisma.user.findUnique({
  where: { email: userInput },
});

// ❌ Bad
const query = `SELECT * FROM users WHERE email = '${userInput}'`;
```

### 2. Broken Authentication

✅ **Prevention**:

- ✅ Use JWT with HTTPS
- ✅ Enforce strong passwords
- ✅ Implement rate limiting
- ✅ Session timeout after inactivity
- ✅ Multi-factor authentication (future)

### 3. Sensitive Data Exposure

✅ **Prevention**:

- ✅ HTTPS for all traffic
- ✅ Encrypt sensitive fields in database
- ✅ Hash passwords with bcrypt
- ✅ Remove sensitive data from logs
- ✅ Use environment variables for secrets

```typescript
// ✅ Hash passwords
const hashedPassword = await bcrypt.hash(password, 10);

// ✅ Encrypt sensitive data
const encrypted = crypto.encrypt(ssn, key);

// ✅ Don't log sensitive data
console.log({ userId, email }); // ✅ OK
console.log({ password, token }); // ❌ NEVER
```

### 4. XML External Entities (XXE)

✅ **Prevention**:

- ✅ Disable XML parsing
- ✅ Use JSON for data interchange
- ✅ Validate file uploads

### 5. Broken Access Control

✅ **Prevention**:

- ✅ Implement RBAC
- ✅ Check permissions on every endpoint
- ✅ Validate user ownership of resources

```typescript
// ✅ Check authorization
async function getBooking(id: string, userId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id },
  });

  // Verify ownership
  if (booking.customerId !== userId && booking.vehicle.ownerId !== userId) {
    throw new Error("Unauthorized");
  }

  return booking;
}
```

### 6. Security Misconfiguration

✅ **Prevention**:

- ✅ Use environment variables
- ✅ Keep dependencies updated
- ✅ Remove debug mode in production
- ✅ Use HTTPS everywhere
- ✅ Configure CORS properly

```typescript
// ✅ CORS Configuration
import cors from "cors";

app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS.split(","),
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
```

### 7. XSS (Cross-Site Scripting)

✅ **Prevention**:

- ✅ Sanitize user input
- ✅ Use React's automatic escaping
- ✅ Content Security Policy (CSP)
- ✅ Escape output

```typescript
// ✅ React auto-escapes
<div>{userInput}</div>

// ✅ DOMPurify for rich content
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(userHTML);

// ❌ Don't use dangerouslySetInnerHTML
<div dangerouslySetInnerHTML={{ __html: userInput }} />
```

### 8. CSRF (Cross-Site Request Forgery)

✅ **Prevention**:

- ✅ Use CSRF tokens
- ✅ SameSite cookies
- ✅ Verify Origin header

```typescript
// ✅ CSRF middleware
import csrf from "csurf";

const csrfProtection = csrf({ cookie: false });

app.post("/api/bookings", csrfProtection, (req, res) => {
  // Handle request
});
```

### 9. Using Components with Known Vulnerabilities

✅ **Prevention**:

- ✅ Run `npm audit` regularly
- ✅ Use `npm audit fix`
- ✅ Keep dependencies updated
- ✅ Use tools like Dependabot

```bash
# Check for vulnerabilities
npm audit

# Fix automatically
npm audit fix

# Check for specific package
npm audit --package lodash
```

### 10. Insufficient Logging & Monitoring

✅ **Prevention**:

- ✅ Log security events (login, role changes)
- ✅ Monitor for anomalies
- ✅ Use Sentry for error tracking
- ✅ Use DataDog for performance monitoring

---

## 🔑 Key Management

### Environment Variables

```bash
# Never commit
.env
.env.local
.env.*.local

# Add to .gitignore
echo ".env.local" >> .gitignore
```

### Secret Rotation

```
Every 90 days:
1. Generate new JWT_SECRET
2. Update all instances
3. Invalidate old tokens
4. Monitor for issues
5. Archive old secret
```

### Secure Storage

- ✅ Railway: Use dashboard secrets
- ✅ Vercel: Use environment variables
- ✅ AWS: Use Secrets Manager
- ✅ Local: Use .env.local

---

## 🚨 Security Checklist

### Before Deployment

```
Authentication
☐ Passwords hashed with bcrypt
☐ JWT tokens implemented
☐ Session timeout configured
☐ Rate limiting enabled
☐ CORS configured

Authorization
☐ RBAC implemented
☐ Permission checks on all endpoints
☐ Resource ownership validated
☐ Admin endpoints protected

Data Security
☐ HTTPS enforced
☐ Sensitive data encrypted
☐ SQL injection prevented (Prisma)
☐ XSS prevention (React escaping)
☐ CSRF tokens implemented
☐ Input validation (Zod)

Infrastructure
☐ Environment variables secure
☐ Secrets not in code
☐ Dependencies updated
☐ npm audit run and fixed
☐ Error messages don't leak info
☐ Logging configured
☐ Monitoring enabled
☐ Backups tested
☐ Disaster recovery plan

API Security
☐ API keys rotated
☐ Rate limiting active
☐ API versioning used
☐ Deprecation warnings sent
```

---

## 🛠️ Security Tools

### Runtime Protection

```bash
# Scan dependencies
npm audit
npm audit fix
npm audit fix --force  # Use with caution

# Check for secrets in code
npm install -g truffleHog
trufflehog filesystem .

# Security linting
npm install -g eslint-plugin-security
```

### CI/CD Security

```yaml
# .github/workflows/security.yml
name: Security Checks

on: [push, pull_request]

jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Run npm audit
        run: npm audit --audit-level=moderate

      - name: Scan with Snyk
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
```

---

## 🆘 Security Incident Response

### If Data Breach Suspected

```
1. Immediate Actions (Within 1 hour)
   ☐ Stop the attack
   ☐ Isolate affected systems
   ☐ Preserve evidence
   ☐ Notify security team

2. Investigation (Within 24 hours)
   ☐ Determine scope
   ☐ Identify affected users
   ☐ Assess damage
   ☐ Document findings

3. Notification (Within 72 hours)
   ☐ Notify users via email
   ☐ Post on status page
   ☐ Contact authorities if required
   ☐ Prepare statement

4. Remediation
   ☐ Fix the vulnerability
   ☐ Rotate credentials
   ☐ Monitor for ongoing attacks
   ☐ Implement improvements
```

---

## 📚 Related Documentation

- [AUTHORIZATION.md](AUTHORIZATION.md) - RBAC & permissions
- [DATA_PROTECTION.md](DATA_PROTECTION.md) - Data privacy
- [BACKEND/AUTHENTICATION.md](../BACKEND/AUTHENTICATION.md) - Auth implementation

---

**Security is everyone's responsibility. Stay vigilant! 🛡️**
