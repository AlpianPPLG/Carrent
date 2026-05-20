# Database Upgrade & Migration Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🔄 Schema Migration Workflow

### Using Prisma Migrations

```bash
# Create new migration
npx prisma migrate dev --name add_vehicles_table

# Apply migration to production
npx prisma migrate deploy

# Reset database (dev only)
npx prisma migrate reset

# View migration status
npx prisma migrate status
```

---

## 📝 Migration Examples

### Adding a New Column

```prisma
// prisma/schema.prisma
model Vehicle {
  id        String   @id @default(cuid())
  brand     String
  model     String
  // New field
  features  String?  // Optional string list
  createdAt DateTime @default(now())
}
```

### Create Migration

```bash
npx prisma migrate dev --name add_features_to_vehicle
```

### Generated Migration

```sql
-- migrations/20240301120000_add_features_to_vehicle/migration.sql
ALTER TABLE `Vehicle` ADD COLUMN `features` VARCHAR(191);
```

---

## 🔀 Large Table Migrations

### Zero-Downtime Migration Strategy

```sql
-- 1. Add new column (small downtime possible)
ALTER TABLE bookings ADD COLUMN status_new VARCHAR(50);

-- 2. Copy data in batches (no downtime)
UPDATE bookings SET status_new = status WHERE id < 1000000;
UPDATE bookings SET status_new = status WHERE id >= 1000000 AND id < 2000000;
UPDATE bookings SET status_new = status WHERE id >= 2000000;

-- 3. Verify data
SELECT COUNT(*) FROM bookings WHERE status_new IS NULL;

-- 4. Swap columns (brief downtime ~1 second)
ALTER TABLE bookings DROP COLUMN status;
ALTER TABLE bookings RENAME COLUMN status_new TO status;

-- 5. Update application code
```

### TypeScript Migration Code

```typescript
// scripts/migrate.ts
import prisma from "@/lib/prisma";

async function migrateStatusField() {
  const BATCH_SIZE = 10000;
  let processed = 0;

  while (true) {
    const bookings = await prisma.booking.findMany({
      where: { statusNew: null },
      take: BATCH_SIZE,
      select: { id: true, status: true },
    });

    if (bookings.length === 0) break;

    await prisma.$executeRawUnsafe(
      `UPDATE bookings SET statusNew = ? WHERE id IN (?)`,
      [bookings[0]?.status, bookings.map((b) => b.id)],
    );

    processed += bookings.length;
    console.log(`Processed: ${processed}`);
  }
}

migrateStatusField().catch(console.error);
```

---

## 🗄️ Data Backups Before Migration

```bash
# Full backup before migration
mysqldump -h localhost -u root -p carrent > carrent_backup_pre_migration.sql

# Backup specific tables
mysqldump -h localhost -u root -p carrent bookings vehicles > carrent_core_tables.sql
```

### Restore if Needed

```bash
# Restore from backup
mysql -h localhost -u root -p carrent < carrent_backup_pre_migration.sql

# Verify restore
SELECT COUNT(*) FROM bookings;
```

---

## 🆙 MySQL Version Upgrade

### Current Version

```sql
SELECT VERSION();
-- 8.0.35-0ubuntu0.22.04.1
```

### Upgrade Path

```
MySQL 5.7 → 8.0 → 8.1 (Future)
```

### Pre-Upgrade Checklist

```bash
# 1. Check table status
mysqlcheck -u root -p carrent --all-databases

# 2. Check for deprecated features
SELECT * FROM information_schema.tables
WHERE TABLE_SCHEMA = 'carrent'
AND TABLE_COLLATION LIKE '%utf8%';

# 3. Backup database
mysqldump -u root -p carrent > carrent_pre_upgrade.sql

# 4. Test on staging
mysql_upgrade -u root -p
```

### Docker Upgrade

```yaml
# Before (docker-compose.yml)
services:
  db:
    image: mysql:5.7

# After
services:
  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: password
```

### Upgrade Steps

```bash
# 1. Pull new image
docker pull mysql:8.0

# 2. Stop container
docker-compose down

# 3. Backup data
docker run --rm -v carrent_db_volume:/var/lib/mysql \
  -v $(pwd):/backup mysql:5.7 \
  mysqldump -u root -p -A > /backup/pre_upgrade.sql

# 4. Update compose file
# 5. Start new container
docker-compose up -d

# 6. Run upgrade
docker exec carrent_db_1 mysql_upgrade -u root -p

# 7. Verify
docker exec carrent_db_1 mysql -u root -p -e "SELECT VERSION();"
```

---

## 🔧 Dependency Updates

### Node.js Upgrade

```bash
# Current version
node --version
# v18.17.0

# Check for breaking changes
npm outdated

# Update to LTS
nvm install 20
nvm use 20

# Verify
npm ci
npm run build
npm run test
```

### Next.js Upgrade

```bash
# Check version
npm list next

# Update
npm install next@latest

# Check breaking changes
# Compare package.json "next" version

# Update TypeScript types
npm install @types/node@latest

# Test
npm run dev
npm run build
```

---

## 🧪 Testing Migrations

### Test Migration Script

```bash
#!/bin/bash
# test-migration.sh

set -e

# 1. Create test database
mysql -u root -p -e "DROP DATABASE IF EXISTS carrent_test;"
mysql -u root -p -e "CREATE DATABASE carrent_test;"

# 2. Restore from backup
mysql -u root -p carrent_test < carrent_backup.sql

# 3. Run migration
DATABASE_URL="mysql://root:password@localhost:3306/carrent_test" \
npx prisma migrate deploy

# 4. Verify
mysql -u root -p -e "SELECT COUNT(*) FROM carrent_test.bookings;"

echo "Migration test successful!"
```

---

## 📊 Migration Rollback Plan

### If Migration Fails

```sql
-- 1. Stop application
-- 2. Restore backup
mysql -u root -p carrent < carrent_backup_pre_migration.sql

-- 3. Reset migration state
DELETE FROM _prisma_migrations
WHERE migration_name = 'add_features_to_vehicle';

-- 4. Investigate issue
-- 5. Retry with fix
```

### Rollback Code

```typescript
// Revert Prisma changes
git revert <commit-hash>
git push origin main

// Redeploy previous version
npm ci
npm run build
npm start
```

---

## 🔍 Verification Queries

### After Migration Checklist

```sql
-- 1. Check table structure
DESCRIBE bookings;

-- 2. Verify data integrity
SELECT COUNT(*) FROM bookings;
SELECT COUNT(*) FROM bookings WHERE status IS NULL;

-- 3. Check indexes
SHOW INDEX FROM bookings;

-- 4. Run constraints
SELECT * FROM bookings WHERE totalPrice < 0;
SELECT * FROM bookings WHERE pickupDate > dropoffDate;

-- 5. Check for orphaned records
SELECT b.* FROM bookings b
LEFT JOIN vehicles v ON b.vehicleId = v.id
WHERE v.id IS NULL;
```

---

## 🔔 Migration Monitoring

### Monitor During Migration

```sql
-- Check progress
SHOW PROCESSLIST;

-- Monitor table lock
SHOW OPEN TABLES WHERE In_use > 0;

-- Check InnoDB status
SHOW ENGINE INNODB STATUS;
```

### Alert on Slow Queries

```sql
-- Enable slow query log
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;

-- View slow queries
SELECT * FROM mysql.slow_log;
```

---

## 📝 Migration Checklist

- [ ] Backup database
- [ ] Test migration on staging
- [ ] Verify data integrity
- [ ] Plan maintenance window
- [ ] Communicate to users
- [ ] Execute migration
- [ ] Monitor for issues
- [ ] Verify in production
- [ ] Update documentation
- [ ] Post-mortem if issues

---

## 🚀 Zero-Downtime Deployment

```bash
#!/bin/bash
# zero-downtime-migration.sh

set -e

# 1. Start new container (old app)
docker-compose up -d app_v1

# 2. Migrate database (backward compatible schema)
npx prisma migrate deploy

# 3. Deploy new app (supports both schema versions)
docker-compose up -d app_v2

# 4. Gradual traffic shift
# ... load balancer configuration ...

# 5. Remove old version
docker-compose rm app_v1
```

---

## 📚 Related Documentation

- [DATABASE_SETUP.md](DATABASE_SETUP.md)
- [DEPLOYMENT_STRATEGY.md](../DEPLOYMENT/DEPLOYMENT_STRATEGY.md)
- [BACKUP_RECOVERY.md](../DEPLOYMENT/BACKUP_RECOVERY.md)

---

**Migrate carefully, restore quickly! 🔄**
