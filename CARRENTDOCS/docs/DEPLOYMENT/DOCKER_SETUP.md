# Docker Setup Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🐳 Docker Overview

**Docker** is a containerization platform that packages your application with all dependencies, ensuring it runs the same everywhere.

### Benefits

- ✅ Same environment (dev, staging, prod)
- ✅ No "works on my machine" problems
- ✅ Easy scaling with container orchestration
- ✅ Better resource utilization

---

## 📋 Prerequisites

1. **Docker installed**

   ```bash
   docker --version  # Should show Docker version
   ```

2. **Docker Compose installed**

   ```bash
   docker-compose --version  # Should show version
   ```

3. **For WSL2 on Windows**: Enable WSL2 backend in Docker Desktop

---

## 🏗️ Project Structure

```
CARRENT/
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
└── src/
```

---

## 📄 Dockerfile

Create `Dockerfile`:

```dockerfile
# ===== Build Stage =====
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./
COPY next.config.js ./

# Install dependencies
RUN npm ci

# Copy source code
COPY src ./src
COPY public ./public
COPY prisma ./prisma

# Generate Prisma client
RUN npx prisma generate

# Build application
RUN npm run build

# ===== Production Stage =====
FROM node:18-alpine

WORKDIR /app

# Install only production dependencies
COPY package*.json ./

RUN npm ci --only=production

# Generate Prisma client
RUN npm install -g prisma
COPY prisma ./prisma
RUN npx prisma generate

# Copy built application from builder
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/tsconfig.json ./

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start application
CMD ["npm", "start"]
```

---

## 🔗 docker-compose.yml

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  # MySQL Database
  mysql:
    image: mysql:8.0
    container_name: carrent-mysql
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      timeout: 20s
      retries: 10
    networks:
      - carrent-network

  # Next.js Application
  app:
    build: .
    container_name: carrent-app
    environment:
      NODE_ENV: production
      DATABASE_URL: mysql://${MYSQL_USER}:${MYSQL_PASSWORD}@mysql:3306/${MYSQL_DATABASE}
      JWT_SECRET: ${JWT_SECRET}
      MIDTRANS_SERVER_KEY: ${MIDTRANS_SERVER_KEY}
      MIDTRANS_CLIENT_KEY: ${MIDTRANS_CLIENT_KEY}
    ports:
      - "3000:3000"
    depends_on:
      mysql:
        condition: service_healthy
    volumes:
      - .:/app
      - /app/node_modules
      - /app/.next
    environment:
      - NODE_ENV=development
    networks:
      - carrent-network

  # Redis Cache (Optional)
  redis:
    image: redis:7-alpine
    container_name: carrent-redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - carrent-network

volumes:
  mysql_data:
  redis_data:

networks:
  carrent-network:
    driver: bridge
```

---

## 🚀 Running with Docker

### Development

1. **Start all services**

   ```bash
   docker-compose up -d
   ```

2. **Check status**

   ```bash
   docker-compose ps
   # Should show mysql, app, redis running
   ```

3. **View logs**

   ```bash
   docker-compose logs -f app
   ```

4. **Access application**
   ```
   http://localhost:3000
   ```

### Stop Services

```bash
docker-compose down
# -v removes volumes too
docker-compose down -v
```

---

## 📦 .dockerignore

Create `.dockerignore`:

```
node_modules
npm-debug.log
.git
.gitignore
README.md
.env
.env.*
.DS_Store
dist
build
.next/cache
*.md
.vscode
.idea
coverage
```

---

## 🛠️ Common Docker Commands

### Image Operations

```bash
# Build image
docker build -t carrent:latest .

# List images
docker images

# Remove image
docker rmi carrent:latest
```

### Container Operations

```bash
# Run container
docker run -p 3000:3000 --env-file .env carrent:latest

# List containers
docker ps
docker ps -a  # including stopped

# Stop container
docker stop <container_id>

# Remove container
docker rm <container_id>

# View logs
docker logs <container_id>
docker logs -f <container_id>  # follow mode
```

### Database Operations

```bash
# Connect to MySQL
docker exec -it carrent-mysql mysql -u carrent -p carrent_db

# View MySQL logs
docker logs carrent-mysql

# Backup database
docker exec carrent-mysql mysqldump -u carrent -p carrent_db > backup.sql

# Restore database
docker exec -i carrent-mysql mysql -u carrent -p carrent_db < backup.sql
```

---

## 🐛 Troubleshooting

### Port Already in Use

**Error**: `bind: address already in use`

**Solution**:

```bash
# Find what's using the port
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use different port in docker-compose
ports:
  - "3001:3000"
```

### Database Connection Error

**Error**: `Error: connect ECONNREFUSED mysql:3306`

**Solution**:

```bash
# Check MySQL is running
docker ps | grep mysql

# Check MySQL logs
docker logs carrent-mysql

# Restart MySQL
docker-compose restart mysql
```

### Out of Disk Space

**Error**: `No space left on device`

**Solution**:

```bash
# Clean up dangling images
docker image prune

# Clean up unused volumes
docker volume prune

# Clean up everything unused
docker system prune -a
```

---

## 📊 Docker Compose Services

### MySQL Service

- **Container Name**: carrent-mysql
- **Port**: 3306
- **Image**: mysql:8.0
- **Volume**: mysql_data (persistent)
- **Health Check**: Every 30s

### Application Service

- **Container Name**: carrent-app
- **Port**: 3000
- **Depends On**: mysql (healthy)
- **Volume**: App source + node_modules

### Redis Service (Optional)

- **Container Name**: carrent-redis
- **Port**: 6379
- **Image**: redis:7-alpine
- **Volume**: redis_data (persistent)

---

## 🔐 Security Best Practices

### 1. Use .env for Secrets

```bash
# DON'T hardcode secrets
environment:
  - JWT_SECRET=my-secret  # ❌ Bad

# DO use environment variables
environment:
  - JWT_SECRET=${JWT_SECRET}
```

### 2. Don't Run as Root

```dockerfile
# Create non-root user
RUN useradd -m appuser
USER appuser

# Run application as non-root
```

### 3. Health Checks

```yaml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
  interval: 30s
  timeout: 3s
  retries: 3
```

### 4. Resource Limits

```yaml
services:
  app:
    deploy:
      resources:
        limits:
          cpus: "1"
          memory: 512M
        reservations:
          cpus: "0.5"
          memory: 256M
```

---

## 📈 Scaling with Docker

### Multiple Instances

```yaml
services:
  app:
    # ... config ...
  app2:
    # ... same config ...
    ports:
      - "3001:3000"
  app3:
    # ... same config ...
    ports:
      - "3002:3000"
```

### With Load Balancer (Nginx)

```yaml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - app

  app:
    # ... replicas ...
```

---

## 🚢 Deployment

### To Docker Hub

```bash
# Login
docker login

# Tag image
docker tag carrent:latest yourusername/carrent:latest

# Push
docker push yourusername/carrent:latest
```

### To Container Registry

```bash
# Azure Container Registry
az acr build --registry <registry-name> --image carrent:latest .

# Google Container Registry
gcloud builds submit --tag gcr.io/<project>/carrent:latest

# AWS ECR
aws ecr get-login-password | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com
docker tag carrent:latest <account>.dkr.ecr.<region>.amazonaws.com/carrent:latest
docker push <account>.dkr.ecr.<region>.amazonaws.com/carrent:latest
```

---

## 📚 Related Documentation

- [DEPLOYMENT_STRATEGY.md](DEPLOYMENT_STRATEGY.md)
- [ENVIRONMENT_SETUP.md](ENVIRONMENT_SETUP.md)
- [CI_CD_PIPELINE.md](CI_CD_PIPELINE.md)

---

**Containerization = Consistency! 🐳**
