# Environment Setup Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📋 .env.example Template

Copy this file to `.env.local` and fill in your values:

```env
# ============================================
# NODE & APP CONFIG
# ============================================
NODE_ENV=development
NEXT_PUBLIC_APP_NAME=CARRENT
NEXT_PUBLIC_APP_URL=http://localhost:3000

# ============================================
# DATABASE
# ============================================
DATABASE_URL="mysql://carrent:password@localhost:3306/carrent_dev"

# For Docker MySQL:
# DATABASE_URL="mysql://carrent:password@mysql:3306/carrent_dev"

# For cloud (Railway, PlanetScale, etc):
# DATABASE_URL="mysql://user:pass@host/dbname"

# ============================================
# JWT & SECURITY
# ============================================
JWT_SECRET="your-secret-key-min-32-chars-here-use-openssl-rand"
JWT_EXPIRY=3600
JWT_REFRESH_EXPIRY=2592000

# Generate: openssl rand -base64 32
# Or: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# ============================================
# PAYMENT GATEWAY (Midtrans)
# ============================================
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY="Client-xxx"
MIDTRANS_SERVER_KEY="Server-xxx"
MIDTRANS_ENVIRONMENT=sandbox

# Get from: https://dashboard.midtrans.com
# Use 'sandbox' for testing, 'production' for live

# ============================================
# EMAIL SERVICE (SendGrid)
# ============================================
SENDGRID_API_KEY="SG.xxx"
SENDGRID_FROM_EMAIL="noreply@carrent.com"
SENDGRID_FROM_NAME=CARRENT

# Get from: https://app.sendgrid.com/settings/api_keys

# ============================================
# LOGGING & DEBUG
# ============================================
DEBUG=false
LOG_LEVEL=info

# For development: true + debug
# For production: false + error

# ============================================
# CORS & SECURITY
# ============================================
NEXT_PUBLIC_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
CORS_ALLOW_CREDENTIALS=true

# ============================================
# OPTIONAL: STORAGE (for file uploads)
# ============================================
# STORAGE_BUCKET_NAME=carrent-uploads
# AWS_REGION=ap-southeast-1
# AWS_ACCESS_KEY_ID=
# AWS_SECRET_ACCESS_KEY=

# ============================================
# OPTIONAL: ANALYTICS
# ============================================
# NEXT_PUBLIC_GA_ID=G-xxxxxx
# SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx

# ============================================
# OPTIONAL: FEATURES FLAGS
# ============================================
FEATURE_GPS_TRACKING=false
FEATURE_INSURANCE=false
FEATURE_DRIVER_HIRE=false
```

---

## 🔐 Environment Variables by Environment

### Development (.env.local)

```env
NODE_ENV=development
DATABASE_URL="mysql://carrent:password@localhost:3306/carrent_dev"
JWT_SECRET="dev-secret-change-in-production"
DEBUG=true
LOG_LEVEL=debug
MIDTRANS_ENVIRONMENT=sandbox
```

### Staging (.env.staging)

```env
NODE_ENV=production
DATABASE_URL="mysql://user:pass@staging-db-host/carrent_staging"
JWT_SECRET="[use secure secret from vault]"
DEBUG=false
LOG_LEVEL=warn
MIDTRANS_ENVIRONMENT=sandbox
SENDGRID_API_KEY="[staging SendGrid key]"
```

### Production (.env.production)

```env
NODE_ENV=production
DATABASE_URL="mysql://user:pass@prod-db-host/carrent_prod"
JWT_SECRET="[use secure secret from vault]"
DEBUG=false
LOG_LEVEL=error
MIDTRANS_ENVIRONMENT=production
SENDGRID_API_KEY="[production SendGrid key]"
NEXT_PUBLIC_APP_URL=https://carrent.com
```

---

## 🔑 Getting API Keys

### Midtrans (Payment Gateway)

1. Go to https://midtrans.com
2. Sign up for merchant account
3. Go to Dashboard → Settings → API Keys
4. Copy:
   - Client Key (for frontend)
   - Server Key (for backend)
5. Choose environment (Sandbox for testing, Production for live)

### SendGrid (Email Service)

1. Go to https://sendgrid.com
2. Create account and verify email
3. Go to Settings → API Keys
4. Create new API Key with "Mail Send" permission
5. Copy and save securely

### JWT Secret

Generate a secure random secret:

```bash
# Using OpenSSL
openssl rand -base64 32

# Or using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Or using bash
head -c 32 /dev/urandom | base64
```

**Example output**:

```
vF3kK8jP9mL2qR4tU7wX0yZ1aB3cD5eF6gH7iJ8kL9mN0oP=
```

---

## 🔒 Security Best Practices

### ✅ DO:

1. **Never commit `.env` files**

   ```bash
   # Add to .gitignore
   .env
   .env.local
   .env.*.local
   ```

2. **Use different secrets per environment**
   - Development: Can be simple, for local use
   - Staging: Same security as production
   - Production: Maximum security

3. **Rotate secrets regularly**
   - Change JWT_SECRET every 6 months
   - Update API keys if compromised

4. **Store in secure vault**
   - Railway: Use dashboard secrets
   - Vercel: Use dashboard environment variables
   - AWS: Use Secrets Manager or Parameter Store

5. **Validate on startup**

   ```typescript
   // src/lib/config.ts
   function validateEnv() {
     const required = ["DATABASE_URL", "JWT_SECRET", "MIDTRANS_SERVER_KEY"];

     for (const key of required) {
       if (!process.env[key]) {
         throw new Error(`Missing required env var: ${key}`);
       }
     }
   }

   if (process.env.NODE_ENV !== "test") {
     validateEnv();
   }
   ```

### ❌ DON'T:

1. Hardcode secrets in code
2. Share secrets in Slack/Email
3. Use same secret in multiple environments
4. Commit `.env` files to git
5. Log secrets to console

---

## 🚀 Deployment Platforms

### Railway

Set environment variables in Railway dashboard:

1. Navigate to project
2. Go to Variables
3. Add environment variables
4. Deploy

### Vercel

Set environment variables:

1. Go to project Settings
2. Click Environment Variables
3. Add variables for different environments (Preview, Production)
4. Redeploy to apply

### Docker/Docker Compose

```yaml
# docker-compose.yml
version: "3.8"
services:
  app:
    build: .
    environment:
      - NODE_ENV=production
      - DATABASE_URL=mysql://user:pass@db:3306/carrent
      - JWT_SECRET=${JWT_SECRET}
      - MIDTRANS_SERVER_KEY=${MIDTRANS_SERVER_KEY}
    ports:
      - "3000:3000"
    depends_on:
      - db

  db:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: carrent
      MYSQL_USER: carrent
      MYSQL_PASSWORD: ${DB_PASSWORD}
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
```

---

## 🧪 Testing Environment

For testing, use special values:

```env
NODE_ENV=test
DATABASE_URL="mysql://test:test@localhost:3306/carrent_test"
JWT_SECRET="test-secret-not-for-production"
DEBUG=true
MIDTRANS_ENVIRONMENT=sandbox
```

---

## 🆘 Troubleshooting

### Variable Not Loaded

```bash
# 1. Check if .env.local exists
ls -la .env.local

# 2. Restart dev server
npm run dev

# 3. Check environment variable
echo $DATABASE_URL
```

### Missing Required Variables

```bash
# Check which variables are missing
npm run validate-env

# If this command doesn't exist, run:
node -e "
  const required = ['DATABASE_URL', 'JWT_SECRET'];
  const missing = required.filter(k => !process.env[k]);
  console.log('Missing:', missing);
"
```

### Type Errors in TypeScript

```bash
# Regenerate types
npm run prisma:generate
```

---

## 📚 Related Documentation

- [DEVELOPMENT_SETUP.md](DEVELOPMENT_SETUP.md) - Setup guide
- [DATABASE_SETUP.md](../BACKEND/DATABASE_SETUP.md) - Database configuration
- [DEPLOYMENT_STRATEGY.md](../DEPLOYMENT/DEPLOYMENT_STRATEGY.md) - Deployment guide

---

**Always handle secrets securely!**
