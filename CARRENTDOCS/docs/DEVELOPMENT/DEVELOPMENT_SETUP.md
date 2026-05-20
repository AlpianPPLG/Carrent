# Development Setup - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Status**: Planning

---

## 📋 Prerequisites

Before starting, ensure you have:

- ✅ Node.js 18+ (18.17.0 or higher)
- ✅ npm 9+ (or yarn/pnpm)
- ✅ MySQL 8.0+ or Docker
- ✅ Git installed
- ✅ Code editor (VS Code recommended)
- ✅ 2GB free disk space

---

## 🚀 Quick Start (5 minutes)

```bash
# 1. Clone repository
git clone https://github.com/your-org/carrent.git
cd carrent

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env.local

# 4. Setup database
npm run db:setup

# 5. Start development server
npm run dev

# 6. Open browser
# http://localhost:3000
```

---

## 🔧 Detailed Setup

### Step 1: Install Node.js

**Windows/Mac**:

- Download from https://nodejs.org/
- Choose LTS version (18.x or 20.x)
- Run installer

**Linux**:

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Verify**:

```bash
node --version  # Should be v18.0.0 or higher
npm --version   # Should be 9.0.0 or higher
```

---

### Step 2: Clone Repository

```bash
# Using HTTPS
git clone https://github.com/your-org/carrent.git

# Or using SSH (if configured)
git clone git@github.com:your-org/carrent.git

# Navigate to project
cd carrent
```

---

### Step 3: Install Dependencies

```bash
# Install all dependencies
npm install

# Or using yarn
yarn install

# Or using pnpm
pnpm install

# Verify installation
npm list  # Shows installed packages
```

**Expected dependencies**:

- next: 14.x
- react: 18.x
- tailwindcss: 3.x
- prisma: 5.x
- typescript: 5.x

---

### Step 4: Setup Environment Variables

Create `.env.local` file in root directory:

```env
# App
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3000

# Database
DATABASE_URL="mysql://carrent:password@localhost:3306/carrent_dev"

# JWT
JWT_SECRET="your-jwt-secret-min-32-chars-here"

# Payment Gateway (Midtrans)
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY="Client-xxx"
MIDTRANS_SERVER_KEY="Server-xxx"

# Email (SendGrid)
SENDGRID_API_KEY="SG.xxx"
SENDGRID_FROM_EMAIL="noreply@carrent.com"

# Optional
DEBUG=true
LOG_LEVEL=debug
```

**Where to get these keys**:

- Midtrans: https://dashboard.midtrans.com
- SendGrid: https://app.sendgrid.com
- JWT_SECRET: Generate random string (use `openssl rand -base64 32`)

---

### Step 5: Setup Database

#### Option A: Local MySQL

```bash
# 1. Install MySQL
# Download from https://dev.mysql.com/downloads/mysql/

# 2. Start MySQL service
# Windows: MySQL server starts automatically
# Mac: brew services start mysql
# Linux: sudo systemctl start mysql

# 3. Create database
mysql -u root -p
CREATE DATABASE carrent_dev;
CREATE USER 'carrent'@'localhost' IDENTIFIED BY 'your-password';
GRANT ALL PRIVILEGES ON carrent_dev.* TO 'carrent'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# 4. Update DATABASE_URL in .env.local
```

#### Option B: Docker MySQL

```bash
# 1. Install Docker from https://docker.com

# 2. Create docker-compose.yml
version: '3.8'
services:
  mysql:
    image: mysql:8.0
    ports:
      - "3306:3306"
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: carrent_dev
      MYSQL_USER: carrent
      MYSQL_PASSWORD: password
    volumes:
      - mysql_data:/var/lib/mysql
volumes:
  mysql_data:

# 3. Run database
docker-compose up -d

# 4. DATABASE_URL already set in .env.local above
```

#### Option C: Cloud Database

```bash
# Use managed MySQL service:
# - AWS RDS
# - DigitalOcean Managed Database
# - Railway
# - Supabase

# Update DATABASE_URL with provided connection string
```

---

### Step 6: Initialize Database

```bash
# 1. Generate Prisma client
npx prisma generate

# 2. Run migrations
npx prisma migrate dev --name init

# 3. Seed database (create test data)
npx prisma db seed

# 4. View database (optional)
npx prisma studio
# Opens http://localhost:5555
```

---

### Step 7: Start Development Server

```bash
# Development mode with hot reload
npm run dev

# Production build
npm run build
npm start

# Other commands
npm run lint      # Run ESLint
npm run format    # Format with Prettier
npm test          # Run tests
npm run type-check # TypeScript check
```

**Expected output**:

```
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

---

### Step 8: Verify Setup

1. **Open Browser**
   - Navigate to http://localhost:3000
   - Should see CARRENT homepage

2. **Test Backend**

   ```bash
   curl http://localhost:3000/api/health
   # Should return: {status: "ok"}
   ```

3. **Test Database**

   ```bash
   npx prisma db execute --stdin
   SELECT COUNT(*) FROM users;
   # Should return some test users
   ```

4. **Test Frontend**
   - Click on "Browse Vehicles"
   - Should load vehicle listings
   - Should see "Browse" and "Search" functions working

---

## 🎯 VS Code Setup

### Recommended Extensions

Install these VS Code extensions:

1. **ES7+ React/Redux/React-Native snippets**
   - ID: dsznajder.es7-react-js-snippets

2. **Prettier - Code formatter**
   - ID: esbenp.prettier-vscode

3. **ESLint**
   - ID: dbaeumer.vscode-eslint

4. **Tailwind CSS IntelliSense**
   - ID: bradlc.vscode-tailwindcss

5. **Thunder Client** (or Postman)
   - ID: rangav.vscode-thunder-client

6. **REST Client**
   - ID: humao.rest-client

### Settings

Create `.vscode/settings.json`:

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[typescript]": {
    "editor.formatOnSave": true
  },
  "[typescriptreact]": {
    "editor.formatOnSave": true
  },
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "tailwindCSS.experimental.classRegex": [
    ["cva\\(([^)]*)\\)", "(?:'|`|\\")([^']*)(?:'|`|\\")"]
  ]
}
```

---

## 📁 Project Structure Walkthrough

```
carrent/
├── src/
│   ├── pages/              # Next.js pages & API routes
│   ├── components/         # React components
│   ├── lib/               # Utilities & helpers
│   ├── types/             # TypeScript types
│   ├── styles/            # CSS & Tailwind
│   └── contexts/          # React Context
│
├── prisma/
│   ├── schema.prisma      # Database schema
│   ├── seed.ts            # Seed script
│   └── migrations/        # Database migrations
│
├── public/                 # Static files
├── docs/                   # Documentation
├── .env.local             # Environment variables (local)
├── .env.example           # Environment template
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript config
├── tailwind.config.ts     # Tailwind config
└── next.config.js         # Next.js config
```

---

## 🧪 Running Tests

```bash
# Unit tests
npm test

# With coverage
npm test -- --coverage

# Watch mode
npm test -- --watch

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

---

## 🔍 Troubleshooting

### Port 3000 Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
npm run dev -- -p 3001
```

### Database Connection Error

```
Error: connect ECONNREFUSED
```

**Solution**:

```bash
# 1. Check MySQL is running
# Windows: Check Services
# Mac: brew services list
# Linux: sudo systemctl status mysql

# 2. Verify DATABASE_URL
echo $DATABASE_URL

# 3. Test connection
mysql -u carrent -p carrent_dev
```

### Module Not Found Error

```bash
# 1. Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# 2. Regenerate Prisma client
npx prisma generate

# 3. Restart dev server
npm run dev
```

### TypeScript Errors

```bash
# Check for type errors
npm run type-check

# Fix by Prettier & ESLint
npm run format
npm run lint -- --fix
```

---

## 🚀 Next Steps After Setup

1. ✅ Read [QUICK_START.md](../QUICK_START.md)
2. ✅ Read [ARCHITECTURE.md](../ARCHITECTURE.md)
3. ✅ Read [BACKEND/BACKEND_ARCHITECTURE.md](../BACKEND/BACKEND_ARCHITECTURE.md)
4. ✅ Read [FRONTEND/FRONTEND_ARCHITECTURE.md](../FRONTEND/FRONTEND_ARCHITECTURE.md)
5. ✅ Create your first branch: `git checkout -b feature/my-feature`
6. ✅ Start coding!

---

## 📚 Related Documentation

- [QUICK_START.md](../QUICK_START.md) - Quick setup guide
- [DEVELOPMENT/CODING_STANDARDS.md](CODING_STANDARDS.md) - Code style guide
- [DEVELOPMENT/GIT_WORKFLOW.md](GIT_WORKFLOW.md) - Git workflow

---

**Happy coding! 🚀**
