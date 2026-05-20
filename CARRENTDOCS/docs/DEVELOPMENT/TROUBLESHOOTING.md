# Troubleshooting Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🔧 Setup Troubleshooting

### npm install Fails

**Error**: `npm ERR! code ERESOLVE`

**Cause**: Dependency conflict

**Solution**:

```bash
rm -rf node_modules package-lock.json
npm cache clean --force
npm install

# If still fails
npm install --legacy-peer-deps
```

---

### Port 3000 Already in Use

**Error**: `Error: listen EADDRINUSE: address already in use :::3000`

**Cause**: Another process using port 3000

**Solution**:

```bash
# Find process
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
npm run dev -- -p 3001
```

---

### Database Connection Error

**Error**: `Error: connect ECONNREFUSED 127.0.0.1:3306`

**Cause**: MySQL not running or wrong credentials

**Solution**:

```bash
# 1. Check MySQL is running
sudo systemctl status mysql
sudo systemctl start mysql

# 2. Verify DATABASE_URL
echo $DATABASE_URL
# Should show: mysql://user:pass@localhost:3306/dbname

# 3. Check credentials
mysql -u carrent -p
# Enter password

# 4. Check database exists
SHOW DATABASES;
```

---

### Prisma Migration Error

**Error**: `Error: P3018`

**Cause**: Migration conflict or dirty database

**Solution**:

```bash
# 1. Reset database (development only!)
npx prisma migrate reset

# 2. Or manually clean
npx prisma migrate deploy --skip-generate

# 3. Re-seed if needed
npx prisma db seed
```

---

## 💻 Development Troubleshooting

### TypeScript Errors After Changes

**Error**: `TS2345: Argument of type 'x' is not assignable to parameter of type 'y'`

**Cause**: Type mismatch

**Solution**:

```bash
# 1. Check types
npm run type-check

# 2. Generate Prisma types
npx prisma generate

# 3. Restart dev server
npm run dev

# 4. Check IDE for issues
# VS Code: Restart TypeScript language server
```

---

### Module Not Found Error

**Error**: `Error: Cannot find module '@/components/Button'`

**Cause**: Incorrect import path or missing file

**Solution**:

```bash
# 1. Check file exists
ls src/components/Button.tsx

# 2. Check jsconfig/tsconfig path aliases
cat tsconfig.json | grep "@/"

# 3. Restart dev server
npm run dev

# 4. Restart IDE
# VS Code: Cmd+Shift+P > TypeScript: Restart TS Server
```

---

### ESLint/Prettier Errors

**Error**: `Expected semicolon`

**Cause**: Code style mismatch

**Solution**:

```bash
# Run prettier
npm run format

# Fix eslint
npm run lint:fix

# Or individual file
npx prettier --write src/file.tsx
npx eslint --fix src/file.tsx
```

---

### React Component Not Rendering

**Error**: Component doesn't show up on page

**Solution**:

```typescript
// 1. Check component is exported
export function MyComponent() {}  // ✅
function MyComponent() {}  // ❌ Missing export

// 2. Check import is correct
import { MyComponent } from '@/components/MyComponent'  // ✅
import MyComponent from '@/components/MyComponent'  // ❌

// 3. Check component is used
<MyComponent />  // ✅
<myComponent />  // ❌ Capital letter required

// 4. Check props are valid
<MyComponent title="Test" />  // If title is in interface
```

---

## 🧪 Testing Troubleshooting

### Tests Won't Run

**Error**: `Cannot find module 'jest'`

**Cause**: Jest not installed or incorrect setup

**Solution**:

```bash
# 1. Install test dependencies
npm install --save-dev jest @testing-library/react @testing-library/jest-dom

# 2. Check jest.config.js exists
ls jest.config.js

# 3. Run tests
npm test
```

---

### Tests Failing Randomly

**Error**: Test passes sometimes, fails other times

**Cause**: Async timing or database state

**Solution**:

```typescript
// Use proper async handling
it("should fetch data", async () => {
  const data = await fetchData();
  expect(data).toBeDefined();
});

// Use beforeEach for clean state
beforeEach(async () => {
  await db.clear();
});

// Don't rely on order
// Each test should be independent
```

---

### Database Tests Failing

**Error**: "Test database is not empty"

**Cause**: Previous test didn't clean up

**Solution**:

```typescript
beforeEach(async () => {
  // Clear test database before each test
  await prisma.booking.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.user.deleteMany();
});

afterEach(async () => {
  // Clean up after each test
  await prisma.$disconnect();
});
```

---

## 🚀 Deployment Troubleshooting

### Build Fails

**Error**: `Error: Build failed`

**Cause**: TypeScript errors, missing dependencies, etc.

**Solution**:

```bash
# 1. Check for type errors
npm run type-check

# 2. Check for lint errors
npm run lint

# 3. Try building locally
npm run build

# 4. Check logs
# Platform logs (Railway, Vercel, etc.)
```

---

### Application Crashes After Deploy

**Error**: Application crashes immediately after deployment

**Cause**: Missing environment variables, database issues

**Solution**:

```bash
# 1. Check environment variables
# Platform dashboard: Settings → Environment Variables

# 2. Check required variables are set
# DATABASE_URL, JWT_SECRET, etc.

# 3. Check database is accessible
# Platform database dashboard

# 4. Check logs for errors
# Platform logs or Sentry
```

---

### 502 Bad Gateway

**Error**: `502 Bad Gateway` after deployment

**Cause**: Application crashed or not responding

**Solution**:

```bash
# 1. Check app is running
curl http://localhost:3000/api/health

# 2. Check logs
# Application error logs

# 3. Check environment variables
# All required vars set?

# 4. Check database
# Can app connect to database?

# 5. Restart application
# Platform dashboard: Restart
```

---

## 🔐 Security Troubleshooting

### Authentication Not Working

**Error**: "Unauthorized" on API calls

**Cause**: Invalid token, missing header, wrong secret

**Solution**:

```bash
# 1. Check token format
# Header: Authorization: Bearer <token>

# 2. Check token is valid
jwt.verify(token, process.env.JWT_SECRET)

# 3. Check JWT_SECRET matches
# Should be same in all environments

# 4. Check token expiry
# Access token expires in 1 hour
# Use refresh token to get new one
```

---

### CORS Errors

**Error**: `Cross-Origin Request Blocked`

**Cause**: CORS not configured properly

**Solution**:

```typescript
// Check CORS is enabled
import cors from "cors";

app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS.split(","),
    credentials: true,
  }),
);

// Check header format
// Origin: http://localhost:3000
// Authorization: Bearer token
```

---

## 📊 Performance Troubleshooting

### Slow API Responses

**Cause**: N+1 queries, missing indexes, etc.

**Solution**:

```bash
# 1. Check for N+1 queries
// Use include in Prisma instead of multiple queries

# 2. Add database indexes
// See ERD.md for index strategy

# 3. Enable query caching
// Use Redis for frequently accessed data

# 4. Paginate responses
// Return data in chunks
```

---

### Memory Leak

**Error**: Memory usage keeps growing

**Cause**: Unreleased resources, infinite loops

**Solution**:

```typescript
// Always close connections
prisma.$disconnect();
client.close();

// Clean up event listeners
element.removeEventListener("click", handler);

// Use proper cleanup in React
useEffect(() => {
  // Setup
  return () => {
    // Cleanup
  };
}, []);
```

---

## 📞 When to Ask for Help

1. **Check this guide** - Most common issues covered
2. **Check documentation** - INDEX.md for topics
3. **Search existing issues** - GitHub Issues
4. **Ask on Slack** - #dev-general channel
5. **Post GitHub issue** - For bugs/features
6. **Email tech lead** - For urgent issues

---

## 🆘 Emergency Contacts

- **Tech Lead**: tech-lead@carrent.com
- **DevOps**: devops@carrent.com
- **Database**: dba@carrent.com
- **Slack**: #dev-general, #help, #urgent

---

## 📚 Related Documentation

- [DEVELOPMENT_SETUP.md](DEVELOPMENT_SETUP.md) - Setup guide
- [SECURITY_GUIDELINES.md](../SECURITY/SECURITY_GUIDELINES.md) - Security
- [TESTING_STRATEGY.md](../TESTING/TESTING_STRATEGY.md) - Testing

---

**Can't find your issue? Create a new GitHub issue! 🐛**
