# Hosting & Deployment Options - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🌍 Hosting Providers Comparison

| Provider     | Cost | Scalability | Database      | DevOps    |
| ------------ | ---- | ----------- | ------------- | --------- |
| Railway      | $$$  | Excellent   | ✅ MySQL      | Easy      |
| Vercel       | $$   | Very Good   | ❌ (external) | Very Easy |
| Fly.io       | $$   | Good        | ❌ (external) | Easy      |
| DigitalOcean | $$   | Good        | ✅            | Moderate  |
| AWS          | $$$$ | Excellent   | ✅ RDS        | Complex   |
| Google Cloud | $$$$ | Excellent   | ✅            | Complex   |
| Heroku       | $$$  | Moderate    | ✅            | Easy      |

---

## 🚀 Recommended Stack

### For MVP (0-10K Users)

**Railway** (All-in-one simplicity)

```
- Next.js on Railway
- MySQL on Railway
- Redis on Railway
- Cost: ~$15-50/month
```

### For Growth (10K-100K Users)

**Vercel + DigitalOcean**

```
- Next.js on Vercel (frontend)
- Node.js on DigitalOcean (backend)
- MySQL on DigitalOcean
- Redis on DigitalOcean
- Cost: ~$100-300/month
```

### For Scale (100K+ Users)

**AWS Multi-Region**

```
- Next.js on CloudFront + S3
- API on ECS/Lambda
- MySQL on RDS
- Redis on ElastiCache
- Cost: $1000+/month
```

---

## 🚂 Railway Deployment

### Setup

1. **Create Railway Account**
   - Visit railway.app
   - Sign up with GitHub

2. **Connect GitHub Repository**
   - Click "New Project"
   - Select "Deploy from GitHub"
   - Choose CARRENT repository

3. **Configure Environment**

   ```
   NODE_ENV=production
   DATABASE_URL=mysql://...
   JWT_SECRET=your-secret
   MIDTRANS_SERVER_KEY=key
   ```

4. **Deploy**
   - Push to `main` branch
   - Railway auto-deploys

### Cost Estimation

```
Free tier: $5/month usage
Standard: $5-20/month for small app
Scaled: $100+/month for large app
```

---

## 🔷 Vercel Deployment

### Setup

1. **Deploy Frontend**

   ```bash
   npm install -g vercel
   vercel --name carrent
   ```

2. **Configure Build**
   - Framework: Next.js
   - Build command: `npm run build`
   - Output directory: `.next`

3. **Environment Variables**
   - Dashboard → Settings → Environment Variables
   - Set NEXT_PUBLIC_API_URL
   - Set JWT_SECRET (for server-side)

### Advantages

- ✅ Global CDN
- ✅ Instant deployments
- ✅ Very fast
- ✅ Easy preview deployments

### Limitations

- ❌ No database hosting
- ❌ Serverless functions have limitations
- ❌ Need external backend for heavy processing

---

## 🌊 DigitalOcean Deployment

### App Platform (Simple)

```bash
# Create app.yaml
name: carrent
services:
  - name: api
    github:
      repo: your-username/carrent
      branch: main
    build_command: npm run build
    run_command: npm run start
    envs:
      - key: NODE_ENV
        value: production
      - key: DATABASE_URL
        value: ${{db.connection_string}}

databases:
  - name: db
    engine: MYSQL
    version: "8.0"
```

### Droplets (Full Control)

```bash
# SSH into droplet
ssh root@your_droplet_ip

# Install Node
curl -sL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MySQL
sudo apt-get install -y mysql-server

# Install PM2
npm install -g pm2

# Clone repo
git clone https://github.com/your-username/carrent.git
cd carrent

# Install dependencies
npm install

# Build
npm run build

# Start with PM2
pm2 start npm --name "carrent" -- start

# Auto-restart on reboot
pm2 startup
pm2 save
```

---

## ☁️ AWS Deployment

### ECS + RDS

```yaml
# CloudFormation template (simplified)
AWSTemplateFormatVersion: "2010-09-09"

Resources:
  # ECS Cluster
  Cluster:
    Type: AWS::ECS::Cluster
    Properties:
      ClusterName: carrent-cluster

  # RDS Database
  Database:
    Type: AWS::RDS::DBInstance
    Properties:
      Engine: mysql
      EngineVersion: "8.0"
      DBInstanceIdentifier: carrent-db
      DBName: carrent
      MasterUsername: admin
      MasterUserPassword: !Sub "{{resolve:secretsmanager:db-password}}"
      AllocatedStorage: 100
      StorageType: gp2

  # ECR Repository
  Repository:
    Type: AWS::ECR::Repository
    Properties:
      RepositoryName: carrent
```

---

## 📊 Performance Optimization

### By Provider

#### Railway

```
- Global network
- Auto scaling
- Minimal config needed
```

#### Vercel

```
- Edge caching
- Auto compression
- Incremental Static Regeneration (ISR)
```

#### DigitalOcean

```
- CDN for static assets
- Database backups
- VPC isolation
```

#### AWS

```
- CloudFront CDN
- Auto scaling groups
- Multi-region failover
```

---

## 🔐 Security Considerations

### By Provider

All major providers offer:

- ✅ HTTPS/TLS
- ✅ DDoS protection
- ✅ Web Application Firewall (WAF)
- ✅ Database encryption
- ✅ Backup & recovery

### Additional Setup Required:

1. **Secrets Management**
   - Never commit secrets
   - Use provider's secret storage
   - Rotate regularly

2. **Network Security**
   - Enable VPC/private networks
   - Whitelist IPs if needed
   - Use SSL certificates

3. **Monitoring & Alerts**
   - Setup error tracking (Sentry)
   - Monitor performance (New Relic)
   - Alert on anomalies

---

## 🚀 CI/CD Integration

### Railway (GitHub Actions)

```yaml
name: Deploy to Railway
on: [push]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: railway-app/setup-cli@v1
      - run: railway up
```

### Vercel

```yaml
name: Deploy to Vercel
on: [push]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
```

---

## 📈 Scaling Checklist

### When to Scale Up

**1. Memory/CPU**

- Monitor: CPU > 70%, Memory > 80%
- Action: Upgrade instance size

**2. Database**

- Monitor: Query time > 1s, connections near max
- Action: Add read replicas, increase connections

**3. Network**

- Monitor: Bandwidth > 80% of limit
- Action: Add CDN, enable compression

**4. Concurrent Users**

- Monitor: Request queue building up
- Action: Add server instances, load balancer

---

## 💰 Cost Estimation

### Monthly Costs (Rough)

**MVP (10K Users)**

```
- Railway All-in-One: $30-50
- Vercel + DigitalOcean: $50-100
- AWS: $100-300
```

**Growth (100K Users)**

```
- Railway: $200-500
- Vercel + DigitalOcean: $500-1000
- AWS: $1000-2000
```

**Scale (1M Users)**

```
- Railway: $2000+
- Vercel + DigitalOcean: $5000+
- AWS: $10000+
```

---

## 🎯 Recommendation for CARRENT

### Phase 1 (MVP)

**Railway** - All-in-one simplicity

- Fastest time to market
- Sufficient for < 10K users
- Easy team onboarding

### Phase 2 (Growth)

**Vercel + DigitalOcean** - Best balance

- Scale frontend independently
- Stable backend infrastructure
- Clear separation of concerns

### Phase 3 (Scale)

**AWS Multi-Region** - Maximum control

- Handle 1M+ concurrent users
- Multi-region failover
- Advanced observability

---

## 🔗 Quick Start Links

- [Railway Docs](https://docs.railway.app/)
- [Vercel Docs](https://vercel.com/docs)
- [DigitalOcean Docs](https://docs.digitalocean.com/)
- [AWS Documentation](https://docs.aws.amazon.com/)

---

**Choose the right home for your app! 🏠**
