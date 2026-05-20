# Database Backup & Recovery Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🛡️ Backup Strategy

### Backup Types

| Type          | Frequency | Duration | Retention     | Use Case       |
| ------------- | --------- | -------- | ------------- | -------------- |
| **Automatic** | Hourly    | 1 hour   | 7 days        | Quick restore  |
| **Daily**     | 1x/day    | ~1 hour  | 30 days       | Recent failure |
| **Weekly**    | 1x/week   | ~2 hours | 90 days       | Corruption     |
| **Monthly**   | 1x/month  | ~4 hours | 1 year        | Compliance     |
| **Manual**    | On-demand | Variable | Until deleted | Before changes |

---

## 🔄 Automated Backups

### By Provider

#### Railway

```
- Automatic backups enabled
- 7-day retention
- One-click restore
- No additional config needed
```

#### DigitalOcean

```
Configure in database cluster:
- Weekly backups: $5/month
- Automated snapshots every 7 days
- Point-in-time recovery
```

#### AWS RDS

```
Configure via AWS Console:
- Backup retention: 1-35 days
- Automated snapshots
- Multi-AZ replication
- Cost: Included in DB pricing
```

---

## 🗂️ Database Backup Script

### Using Prisma + MySQL Dump

```bash
#!/bin/bash
# backup-database.sh

DB_NAME="carrent"
DB_USER="root"
DB_HOST="localhost"
BACKUP_DIR="./backups"
BACKUP_DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/carrent_$BACKUP_DATE.sql"

# Create backup directory
mkdir -p $BACKUP_DIR

# Perform backup
mysqldump -h $DB_HOST -u $DB_USER -p$DB_PASSWORD \
  --single-transaction \
  --lock-tables=false \
  $DB_NAME > $BACKUP_FILE

# Compress
gzip $BACKUP_FILE

# Remove old backups (keep last 30 days)
find $BACKUP_DIR -name "*.sql.gz" -mtime +30 -delete

# Upload to cloud storage (optional)
aws s3 cp $BACKUP_FILE.gz s3://carrent-backups/

echo "Backup completed: $BACKUP_FILE.gz"
```

### Using mysqldump

```bash
# Full database backup
mysqldump -h localhost -u root -p carrent > carrent_full_backup.sql

# Specific table
mysqldump -h localhost -u root -p carrent bookings > bookings_backup.sql

# With compression
mysqldump -h localhost -u root -p carrent | gzip > carrent_backup.sql.gz

# With timestamp
mysqldump -h localhost -u root -p carrent > carrent_$(date +%Y%m%d_%H%M%S).sql
```

---

## 📤 Cloud Backup Storage

### AWS S3 Backup

```bash
#!/bin/bash
# backup-to-s3.sh

DB_BACKUP="carrent_$(date +%Y%m%d_%H%M%S).sql"

# Create backup
mysqldump -h $DB_HOST -u $DB_USER -p$DB_PASSWORD carrent > $DB_BACKUP

# Compress
gzip $DB_BACKUP

# Upload to S3
aws s3 cp "${DB_BACKUP}.gz" s3://carrent-backups/

# Set lifecycle policy (automatic cleanup after 90 days)
aws s3api put-bucket-lifecycle-configuration \
  --bucket carrent-backups \
  --lifecycle-configuration file://lifecycle.json
```

### Lifecycle Policy (lifecycle.json)

```json
{
  "Rules": [
    {
      "Id": "DeleteOldBackups",
      "Status": "Enabled",
      "ExpirationInDays": 90,
      "NoncurrentVersionExpirationInDays": 30
    },
    {
      "Id": "TransitionToGlacier",
      "Status": "Enabled",
      "Transitions": [
        {
          "Days": 30,
          "StorageClass": "GLACIER"
        }
      ]
    }
  ]
}
```

---

## 📥 Recovery Procedures

### Scenario 1: Quick Recovery (Last Hour)

```bash
# Most providers support automated hourly backups
# Railway: Dashboard → Database → Backups → Restore
# DigitalOcean: Dashboard → Databases → Backups → Restore Point

# Manual recovery from backup file
mysql -h localhost -u root -p carrent < carrent_latest.sql
```

### Scenario 2: Point-in-Time Recovery (Last 7 Days)

```bash
# DigitalOcean PITR
doctl databases backup create carrent

# AWS RDS PITR
aws rds restore-db-instance-to-point-in-time \
  --source-db-instance-identifier carrent-prod \
  --target-db-instance-identifier carrent-recovered \
  --restore-time 2024-02-28T12:00:00Z

# Connect to recovered instance
mysql -h carrent-recovered.xxxxx.rds.amazonaws.com -u admin -p
```

### Scenario 3: Corrupted Data Recovery

```bash
# 1. Identify corruption
SELECT * FROM bookings WHERE rentalDays < 0; -- Invalid data

# 2. Restore from backup before corruption occurred
mysql -h localhost -u root -p carrent < carrent_2024_02_27.sql

# 3. Manually verify critical tables
SELECT COUNT(*) FROM bookings;
SELECT COUNT(*) FROM payments;
SELECT COUNT(*) FROM reviews;

# 4. Compare checksums with production
CHECKSUM TABLE bookings, payments, reviews;
```

### Scenario 4: Ransomware Attack

```bash
# Immediate actions:
# 1. Isolate database immediately
# 2. Create snapshot for forensics
# 3. Restore from clean backup (before attack)

# AWS: Create snapshot before deletion
aws rds create-db-snapshot \
  --db-instance-identifier carrent-prod \
  --db-snapshot-identifier carrent-forensics-2024-02-28

# Restore from 24+ hours ago
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier carrent-prod-recovered \
  --db-snapshot-identifier carrent-snapshot-2024-02-27
```

---

## ✅ Verification & Testing

### Weekly Backup Test

```bash
#!/bin/bash
# test-backup-restore.sh

TEST_DB="carrent_test"
BACKUP_FILE="carrent_latest.sql"

# Create test database
mysql -h localhost -u root -p -e "CREATE DATABASE $TEST_DB;"

# Restore backup
mysql -h localhost -u root -p $TEST_DB < $BACKUP_FILE

# Verify data integrity
PROD_COUNT=$(mysql -h localhost -u root -p carrent -N -e "SELECT COUNT(*) FROM bookings;")
TEST_COUNT=$(mysql -h localhost -u root -p $TEST_DB -N -e "SELECT COUNT(*) FROM bookings;")

if [ "$PROD_COUNT" -eq "$TEST_COUNT" ]; then
  echo "✅ Backup verified: $PROD_COUNT records"
else
  echo "❌ Backup verification failed!"
  echo "Production: $PROD_COUNT"
  echo "Test: $TEST_COUNT"
fi

# Cleanup
mysql -h localhost -u root -p -e "DROP DATABASE $TEST_DB;"
```

### Data Integrity Checks

```sql
-- Verify no orphaned records
SELECT bookings.id
FROM bookings
LEFT JOIN users ON bookings.customerId = users.id
WHERE users.id IS NULL;

-- Check for duplicate bookings
SELECT vehicleId, customerId, COUNT(*)
FROM bookings
GROUP BY vehicleId, customerId, pickupDate
HAVING COUNT(*) > 1;

-- Validate payment amounts
SELECT bookings.id, bookings.totalPrice, payments.amount
FROM bookings
LEFT JOIN payments ON bookings.id = payments.bookingId
WHERE bookings.totalPrice != payments.amount;
```

---

## 🔐 Backup Security

### Encryption

```bash
# Encrypt backup before upload
openssl enc -aes-256-cbc -in carrent_backup.sql -out carrent_backup.sql.enc

# Decrypt for restore
openssl enc -d -aes-256-cbc -in carrent_backup.sql.enc -out carrent_backup.sql
```

### AWS S3 Encryption

```bash
# Enable server-side encryption
aws s3api put-bucket-encryption \
  --bucket carrent-backups \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "AES256"
      }
    }]
  }'

# Enable versioning for protection
aws s3api put-bucket-versioning \
  --bucket carrent-backups \
  --versioning-configuration Status=Enabled
```

### Access Control

```bash
# Restrict S3 bucket access
aws s3api put-bucket-policy \
  --bucket carrent-backups \
  --policy '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::123456789:role/BackupRole"
      },
      "Action": "s3:*",
      "Resource": [
        "arn:aws:s3:::carrent-backups",
        "arn:aws:s3:::carrent-backups/*"
      ]
    }]
  }'
```

---

## 📊 Backup Monitoring

### Backup Status Dashboard

```bash
#!/bin/bash
# monitor-backups.sh

echo "=== Backup Health Check ==="
echo ""

# Check latest backup
LATEST_BACKUP=$(ls -1t backups/*.sql.gz 2>/dev/null | head -1)
BACKUP_AGE=$(($(date +%s) - $(stat -f%m $LATEST_BACKUP 2>/dev/null || date +%s)))
BACKUP_AGE_HOURS=$((BACKUP_AGE / 3600))

echo "Latest Backup: $(basename $LATEST_BACKUP)"
echo "Age: ${BACKUP_AGE_HOURS}h ago"

if [ $BACKUP_AGE_HOURS -gt 24 ]; then
  echo "⚠️ WARNING: Backup older than 24 hours!"
else
  echo "✅ Backup is recent"
fi

echo ""

# Check backup size
echo "Backup Sizes:"
du -h backups/ | tail -5

echo ""
echo "Backup Storage in S3:"
aws s3 ls s3://carrent-backups/ --recursive --summarize
```

---

## 🚨 Disaster Recovery Plan

### RTO & RPO Targets

| Scenario        | RTO     | RPO      |
| --------------- | ------- | -------- |
| Database crash  | 15 min  | 1 hour   |
| Data corruption | 30 min  | 1 hour   |
| Ransomware      | 1 hour  | 24 hours |
| Region failure  | 2 hours | 1 hour   |

### Step-by-Step Recovery

1. **Detection (5 min)**
   - Monitoring alerts
   - Team notification

2. **Assessment (5 min)**
   - Determine problem scope
   - Select appropriate backup

3. **Recovery (10 min)**
   - Restore from backup
   - Verify data integrity

4. **Validation (5 min)**
   - Run checksums
   - Spot-check records
   - Test critical flows

5. **Notification (5 min)**
   - Notify stakeholders
   - Update status page

---

## 📚 Related Documentation

- [DATABASE_SETUP.md](../BACKEND/DATABASE_SETUP.md)
- [DEPLOYMENT_STRATEGY.md](DEPLOYMENT_STRATEGY.md)
- [SECURITY_GUIDELINES.md](../SECURITY/SECURITY_GUIDELINES.md)

---

**Regular backups = Peace of mind! 🛡️**
