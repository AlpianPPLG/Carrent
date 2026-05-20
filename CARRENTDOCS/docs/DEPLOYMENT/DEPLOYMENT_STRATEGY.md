# Deployment Strategy - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Status**: Planning

---

## Overview

Strategi deployment CARRENT mencakup development, staging, dan production environments dengan CI/CD pipeline otomatis.

---

## 🔄 Deployment Environments

### Development (Local)

- **Server**: Local machine
- **Database**: Local MySQL
- **Updates**: Real-time via hot reload
- **CI/CD**: None (manual testing)

### Staging

- **Server**: Cloud provider (Railway/Render)
- **Database**: Staging MySQL
- **URL**: staging.carrent.com
- **Purpose**: Pre-production testing
- **Updates**: Automated on push to `develop` branch
- **CI/CD**: Yes

### Production

- **Server**: Cloud provider (Railway/AWS/DigitalOcean)
- **Database**: Production MySQL + replicas
- **URL**: carrent.com
- **Purpose**: Live user-facing
- **Updates**: Manual trigger on tagged release
- **CI/CD**: Yes
- **Backup**: Daily automated backups

---

## 🚀 Deployment Process

### Step 1: Pre-Deployment Checklist

```
☐ All tests passing locally
☐ All tests passing in CI
☐ Code review approved
☐ No console errors/warnings
☐ Database migrations prepared
☐ Environment variables set
☐ Security review completed
☐ Performance check passed
```

### Step 2: Build

```bash
# Build Next.js application
npm run build

# Expected output: .next/ folder with optimized code
```

### Step 3: Database Migration

```bash
# Apply Prisma migrations
npx prisma migrate deploy

# Seed if needed
npx prisma db seed
```

### Step 4: Deploy

```bash
# Option A: Using git (auto-deploy on push)
git push origin main

# Option B: Manual deploy
npm run deploy

# Option C: Using platform CLI
railway deploy  # Railway
vercel deploy   # Vercel
az webapp up     # Azure
```

### Step 5: Verify

```bash
# Check if deployed
curl https://carrent.com/api/health

# Check logs
railway logs
vercel logs

# Monitor performance
# - Check dashboard for errors
# - Monitor uptime & latency
# - Check database performance
```

---

## 🔌 Hosting Options

### Option 1: Railway

**Pros**:

- ✅ Simple git integration
- ✅ Database included
- ✅ Environment variables built-in
- ✅ Good free tier

**Cons**:

- ❌ Limited customization
- ❌ Smaller community

**Setup**:

```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### Option 2: Vercel

**Pros**:

- ✅ Next.js optimized
- ✅ CDN included
- ✅ Excellent performance
- ✅ Zero-config deployment

**Cons**:

- ❌ Database requires external service
- ❌ Higher costs at scale

**Setup**:

```bash
npm install -g vercel
vercel login
vercel
```

### Option 3: AWS (Recommended for Scale)

**Services**:

- EC2: Application server
- RDS: MySQL database
- CloudFront: CDN
- S3: Static assets
- Route53: Domain management

### Option 4: DigitalOcean

**Services**:

- App Platform: Application
- Managed Databases: MySQL
- Spaces: CDN
- Droplets: More control

---

## 🔐 Environment Variables

### Development (.env.local)

```env
NODE_ENV=development
DATABASE_URL=...
JWT_SECRET=...
MIDTRANS_SERVER_KEY=...
```

### Staging (.env.staging)

```env
NODE_ENV=production
DATABASE_URL=...
JWT_SECRET=...
MIDTRANS_SERVER_KEY=...
LOG_LEVEL=debug
```

### Production (.env.production)

```env
NODE_ENV=production
DATABASE_URL=...
JWT_SECRET=...
MIDTRANS_SERVER_KEY=...
LOG_LEVEL=error
```

**Management**:

- Store in platform's secret manager (Railway/Vercel)
- Never commit `.env` files
- Rotate secrets regularly
- Use different keys per environment

---

## 🧪 Pre-Deployment Testing

### Automated Tests

```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# Coverage report
npm test -- --coverage
```

### Manual Testing

```
☐ Browse homepage
☐ Search vehicles
☐ Complete booking flow
☐ Process payment
☐ Login/logout
☐ Admin dashboard access
☐ Mobile responsive
☐ API endpoints response correctly
```

### Performance Testing

```bash
# Lighthouse CI
lhci autorun

# Expected scores:
# - Performance: > 90
# - Accessibility: > 90
# - Best Practices: > 90
# - SEO: > 90
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: "18"

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Run type check
        run: npm run type-check

      - name: Run tests
        run: npm test

      - name: Build
        run: npm run build

  deploy-staging:
    needs: test
    if: github.ref == 'refs/heads/develop'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Railway (Staging)
        run: railway up
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}

  deploy-production:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Railway (Production)
        run: railway up --environment production
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

---

## 📊 Monitoring & Logging

### Application Monitoring

```bash
# Error tracking
npm install @sentry/nextjs
npm install @sentry/cli

# Performance monitoring
npm install web-vitals
```

### Logging

```typescript
// src/lib/logger.ts
import * as Sentry from "@sentry/nextjs";

export function logError(error: Error, context?: any) {
  Sentry.captureException(error, { extra: context });
  console.error(error);
}

export function logInfo(message: string, data?: any) {
  console.log(message, data);
}
```

### Services

- **Error Tracking**: Sentry (sentry.io)
- **Uptime Monitoring**: Uptime Robot (uptimerobot.com)
- **Performance**: DataDog or New Relic
- **Logs**: CloudWatch (AWS) or Papertrail

---

## 🔄 Rollback Strategy

### If Deployment Fails

```bash
# Option 1: Revert last commit
git revert HEAD
git push

# Option 2: Rollback to previous version
railway rollback
# or
vercel rollback

# Option 3: Manual downtime
# - Notify users
# - Revert database if needed
# - Deploy previous stable version
```

---

## 📈 Scaling Strategy

### Horizontal Scaling

```
Load Balancer
    ↓
┌─────────────────┐
│ App Instance 1  │
│ App Instance 2  │
│ App Instance 3  │
└─────────────────┘
    ↓
Database Connection Pool
    ↓
┌─────────────────┐
│ MySQL Primary   │
│ MySQL Replica   │
└─────────────────┘
```

### Database Scaling

```
App → Primary DB (writes)
    ↘
    → Read Replica 1
    ↘
    → Read Replica 2
```

### CDN for Static Assets

```
User Browser
    ↓
CloudFront (CDN)
    ↓
S3 (Origin)
```

---

## 💾 Backup Strategy

### Automated Backups

```
Daily at 2 AM UTC
├─ Full database backup
├─ Stored in S3
├─ Retained for 30 days
└─ Tested monthly
```

### Manual Backup

```bash
# Dump database
mysqldump -u user -p database > backup.sql

# Restore from backup
mysql -u user -p database < backup.sql
```

---

## 📚 Related Documentation

- [DEPLOYMENT/CI_CD_PIPELINE.md](CI_CD_PIPELINE.md) - GitHub Actions setup
- [DEPLOYMENT/DOCKER_SETUP.md](DOCKER_SETUP.md) - Containerization
- [DEPLOYMENT/HOSTING_OPTIONS.md](HOSTING_OPTIONS.md) - Provider comparison

---

**Next**: Read [CI_CD_PIPELINE.md](CI_CD_PIPELINE.md) for automated deployment.
