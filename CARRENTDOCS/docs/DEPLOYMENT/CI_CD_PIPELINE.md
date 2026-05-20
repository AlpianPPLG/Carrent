# CI/CD Pipeline - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🚀 GitHub Actions Workflow

### Main CI/CD Pipeline

**File**: `.github/workflows/ci-cd.yml`

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, staging, develop]
  pull_request:
    branches: [main, staging, develop]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  # ===== Quality Checks =====
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: "18"
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: TypeScript check
        run: npm run type-check

      - name: Linting
        run: npm run lint

      - name: Format check
        run: npm run format:check

  # ===== Unit Tests =====
  test:
    runs-on: ubuntu-latest
    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_ROOT_PASSWORD: root
          MYSQL_DATABASE: carrent_test
        options: >-
          --health-cmd="mysqladmin ping"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=3
        ports:
          - 3306:3306

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: "18"
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: Setup database
        env:
          DATABASE_URL: mysql://root:root@localhost:3306/carrent_test
        run: |
          npx prisma generate
          npx prisma db push --skip-generate

      - name: Run unit tests
        run: npm run test:unit

      - name: Run integration tests
        run: npm run test:integration

  # ===== Build =====
  build:
    runs-on: ubuntu-latest
    needs: [quality, test]
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: "18"
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: Build application
        run: npm run build

      - name: Check bundle size
        run: |
          npm run build:analyze

      - name: Upload build artifacts
        uses: actions/upload-artifact@v3
        with:
          name: build-output
          path: .next

  # ===== Security Scan =====
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: "18"
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: Security audit
        run: npm audit --audit-level=moderate

      - name: Dependency scan
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: "fs"
          scan-ref: "."

  # ===== Deploy to Staging =====
  deploy-staging:
    if: github.ref == 'refs/heads/staging' && github.event_name == 'push'
    runs-on: ubuntu-latest
    needs: [build, security]
    steps:
      - uses: actions/checkout@v3

      - name: Deploy to Railway (Staging)
        env:
          RAILWAY_API_TOKEN: ${{ secrets.RAILWAY_API_TOKEN }}
          RAILWAY_PROJECT_ID: ${{ secrets.RAILWAY_STAGING_PROJECT_ID }}
          RAILWAY_SERVICE_ID: ${{ secrets.RAILWAY_STAGING_SERVICE_ID }}
        run: |
          npm install -g railway
          railway up --service $RAILWAY_SERVICE_ID --project $RAILWAY_PROJECT_ID

  # ===== Deploy to Production =====
  deploy-prod:
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    needs: [build, security]
    environment: production
    steps:
      - uses: actions/checkout@v3

      - name: Deploy to Railway (Production)
        env:
          RAILWAY_API_TOKEN: ${{ secrets.RAILWAY_API_TOKEN }}
          RAILWAY_PROJECT_ID: ${{ secrets.RAILWAY_PRODUCTION_PROJECT_ID }}
          RAILWAY_SERVICE_ID: ${{ secrets.RAILWAY_PRODUCTION_SERVICE_ID }}
        run: |
          npm install -g railway
          railway up --service $RAILWAY_SERVICE_ID --project $RAILWAY_PROJECT_ID

      - name: Smoke tests
        run: |
          npm run test:smoke -- --baseUrl=https://carrent.app
```

---

## 🔄 Pipeline Stages

### 1. Quality Checks (5 min)

- TypeScript compilation
- ESLint linting
- Prettier formatting
- No issues? Continue

### 2. Testing (10 min)

- Unit tests (70% coverage required)
- Integration tests
- All passing? Continue

### 3. Build (5 min)

- Next.js build
- Check bundle size
- Upload artifacts

### 4. Security Scan (5 min)

- Dependency audit
- Vulnerability scan
- No critical issues? Continue

### 5. Deploy Staging (5 min)

- Deploy to staging environment
- Run smoke tests
- Monitor logs

### 6. Deploy Production (5 min)

- Deploy to production (manual approval)
- Run smoke tests
- Monitor performance

**Total Time**: ~35 minutes

---

## 📋 Branch Strategy

```
main (production)
  ↑ PR + tests

staging (pre-production)
  ↑ PR + tests

develop (development)
  ↑ PR + tests

feature/xxx, bugfix/xxx (feature branches)
```

### Main Branch

- Production code
- All tests must pass
- Requires 2 approvals
- Triggers prod deployment

### Staging Branch

- Pre-production testing
- Requires 1 approval
- Triggers staging deployment

### Develop Branch

- Latest development code
- Tests must pass
- Auto-merge for minor fixes

---

## ✅ Required Checks

| Check      | Pass Requirement      |
| ---------- | --------------------- |
| TypeScript | No errors             |
| Linting    | 0 errors, <5 warnings |
| Tests      | 70% coverage minimum  |
| Build      | Must complete         |
| Security   | No critical issues    |

---

## 🔑 Secrets Required

Store in GitHub Settings → Secrets:

```
RAILWAY_API_TOKEN           # Railway deployment token
RAILWAY_STAGING_PROJECT_ID  # Staging project
RAILWAY_STAGING_SERVICE_ID  # Staging service
RAILWAY_PRODUCTION_PROJECT_ID # Prod project
RAILWAY_PRODUCTION_SERVICE_ID # Prod service
```

---

## 📊 Workflow Triggers

| Event           | Trigger              |
| --------------- | -------------------- |
| Push to main    | Deploy to production |
| Push to staging | Deploy to staging    |
| Push to develop | Run tests only       |
| Pull request    | Run all checks       |

---

## 🚨 Rollback Procedure

If production deployment fails:

```bash
# 1. Check logs
# GitHub Actions → Workflows → Latest run

# 2. Identify issue
# TypeScript error? Test failure? Deployment failure?

# 3. Fix locally
git checkout main
# Fix the issue
git push

# 4. Auto-redeploy
# Pipeline runs automatically
```

---

## 📈 Monitoring

### Pre-deployment

```bash
npm run test:smoke -- --baseUrl=https://staging.carrent.app
```

### Post-deployment

- Check application uptime
- Monitor error rates
- Check response times
- Review logs

### Sentry Integration

```typescript
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

---

## 🔧 Local Testing

### Before pushing

```bash
# Run all checks locally
npm run quality

# Should run:
npm run type-check
npm run lint
npm run format:check
npm run test:unit
npm run test:integration
npm run build
```

---

## 📚 Related Documentation

- [DEPLOYMENT_STRATEGY.md](DEPLOYMENT_STRATEGY.md)
- [TESTING_STRATEGY.md](../TESTING/TESTING_STRATEGY.md)
- [SECURITY_GUIDELINES.md](../SECURITY/SECURITY_GUIDELINES.md)

---

**Automate everything! 🤖**
