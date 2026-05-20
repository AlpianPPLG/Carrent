# Project Structure Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📁 Root Level Structure

```
CARRENT/
├── .github/
│   └── workflows/          # GitHub Actions CI/CD
├── docs/                   # Documentation
├── prisma/                 # Database schema & migrations
├── public/                 # Static files (images, icons)
├── src/                    # Application source code
├── .env.example            # Environment template
├── .gitignore              # Git ignore rules
├── docker-compose.yml      # Docker configuration
├── Dockerfile              # Container image
├── next.config.js          # Next.js configuration
├── package.json            # Dependencies & scripts
├── postcss.config.mjs       # PostCSS configuration
├── tailwind.config.ts      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
└── README.md               # Project overview
```

---

## 📂 /src - Application Code

### Structure Overview

```
src/
├── components/             # React components
├── contexts/               # React Context providers
├── lib/                    # Utilities & helpers
├── pages/                  # Next.js pages & API routes
├── styles/                 # Global styles
└── types/                  # TypeScript type definitions
```

### /src/components - Components

**Organized by functionality & complexity:**

```
components/
├── ui/                     # Atomic UI components
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   └── Badge.tsx
│
├── common/                 # Commonly reused components
│   ├── Navigation.tsx
│   ├── Header.tsx
│   ├── Footer.tsx
│   └── Layout.tsx
│
├── features/               # Feature-specific components
│   ├── Vehicle/
│   │   ├── VehicleCard.tsx
│   │   ├── VehicleForm.tsx
│   │   └── VehicleList.tsx
│   │
│   ├── Booking/
│   │   ├── BookingForm.tsx
│   │   ├── BookingCard.tsx
│   │   └── BookingTimeline.tsx
│   │
│   └── Review/
│       ├── ReviewForm.tsx
│       ├── ReviewCard.tsx
│       └── RatingSummary.tsx
│
└── hoc/                    # Higher-order components
    ├── withAuth.tsx
    ├── withRoleCheck.tsx
    └── withLoadingState.tsx
```

### /src/contexts - State Management

```
contexts/
├── AuthContext.tsx         # Authentication & user state
├── ToastContext.tsx        # Toast notifications
├── ThemeContext.tsx        # Light/dark mode
└── BookingContext.tsx      # Booking workflow state
```

### /src/lib - Utilities

```
lib/
├── api-client.ts           # API client with axios
├── api-response.ts         # Response types & handlers
├── auth.ts                 # Authentication utilities
├── email.ts                # Email sending
├── errors.ts               # Error handling
├── prisma.ts               # Prisma client singleton
├── utils.ts                # General utilities
└── validations.ts          # Zod validation schemas
```

### /src/pages - Pages & API

```
pages/
├── index.tsx               # Home page
├── 404.tsx                 # Not found page
├── _app.tsx                # App wrapper
├── _document.tsx           # Document wrapper
│
├── dashboard/              # User dashboard
│   ├── index.tsx
│   └── bookings.tsx
│
├── vehicles/               # Vehicle listing
│   ├── index.tsx
│   ├── [id].tsx           # Vehicle details
│   └── search.tsx         # Search page
│
├── admin/                  # Admin pages
│   ├── index.tsx
│   ├── users/
│   ├── vehicles/
│   └── bookings/
│
├── api/                    # API routes
│   ├── auth/
│   │   ├── register.ts
│   │   ├── login.ts
│   │   └── logout.ts
│   │
│   ├── vehicles/
│   │   ├── index.ts        # GET/POST vehicles
│   │   ├── [id].ts         # GET/PUT/DELETE vehicle
│   │   └── search.ts       # Search vehicles
│   │
│   ├── bookings/
│   │   ├── index.ts
│   │   ├── [id].ts
│   │   └── [id]/cancel.ts
│   │
│   ├── reviews/
│   │   ├── index.ts
│   │   └── [id].ts
│   │
│   └── health.ts           # Health check
│
└── auth/
    ├── login.tsx
    ├── register.tsx
    └── forgot-password.tsx
```

### /src/styles - Styling

```
styles/
├── globals.css             # Global styles
├── variables.css           # CSS variables
├── components.css          # Component-specific styles
└── animations.css          # Animations & transitions
```

### /src/types - Type Definitions

```
types/
├── api.ts                  # API response types
├── auth.ts                 # Authentication types
├── models.ts               # Database model types
├── component.ts            # Component prop types
├── errors.ts               # Error types
└── index.ts                # Type exports
```

---

## 📊 /prisma - Database

### Structure

```
prisma/
├── schema.prisma           # Database schema definition
├── seed.ts                 # Database seeding
├── seed-categories.ts      # Category seeding
└── migrations/             # Schema migration history
    ├── migration_lock.toml
    ├── 20260127055133_init/
    │   └── migration.sql
    └── 20260127102444_enhanced_schema/
        └── migration.sql
```

### schema.prisma Example Structure

```prisma
// ===== Models =====
model User { ... }
model Vehicle { ... }
model Booking { ... }
model Review { ... }

// ===== Enums =====
enum UserRole { ... }
enum BookingStatus { ... }
enum ReviewRating { ... }
```

---

## 📚 /docs - Documentation

### Structure

```
docs/
├── INDEX.md                # Documentation index
├── ARCHITECTURE.md         # System architecture
├── PRD.md                  # Product requirements
│
├── BACKEND/
│   ├── BACKEND_ARCHITECTURE.md
│   ├── ERD.md
│   ├── AUTHENTICATION.md
│   ├── DATABASE_SETUP.md
│   └── API_SPECIFICATION.md
│
├── FRONTEND/
│   ├── FRONTEND_ARCHITECTURE.md
│   ├── UI_UX_GUIDELINES.md
│   ├── COMPONENT_LIBRARY.md
│   ├── STYLING_GUIDE.md
│   ├── RESPONSIVE_DESIGN.md
│   └── ACCESSIBILITY.md
│
├── DEVELOPMENT/
│   ├── DEVELOPMENT_SETUP.md
│   ├── CODING_STANDARDS.md
│   ├── GIT_WORKFLOW.md
│   ├── CODE_REVIEW.md
│   └── TROUBLESHOOTING.md
│
├── TESTING/
│   ├── TESTING_STRATEGY.md
│   └── TESTING_DETAILED.md
│
├── DEPLOYMENT/
│   ├── DEPLOYMENT_STRATEGY.md
│   ├── ENVIRONMENT_SETUP.md
│   ├── CI_CD_PIPELINE.md
│   └── DOCKER_SETUP.md
│
├── SECURITY/
│   ├── SECURITY_GUIDELINES.md
│   └── AUTHORIZATION.md
│
├── PERFORMANCE/
│   └── PERFORMANCE_OPTIMIZATION.md
│
├── FEATURES/
│   ├── FEATURE_1_VEHICLE_MANAGEMENT.md
│   ├── FEATURE_2_BOOKING_SYSTEM.md
│   └── FEATURE_3_REVIEW_RATING.md
│
├── GUIDES/
│   └── GETTING_STARTED.md
│
└── ADDITIONAL/
    ├── FAQ.md
    ├── GLOSSARY.md
    └── CONTRIBUTING.md
```

---

## 📁 /public - Static Assets

```
public/
├── images/
│   ├── logo.png            # Application logo
│   ├── vehicles/           # Vehicle images
│   └── backgrounds/        # Background images
│
├── icons/
│   ├── home.svg
│   ├── vehicle.svg
│   └── booking.svg
│
└── fonts/
    ├── inter-regular.woff2
    └── inter-bold.woff2
```

---

## ⚙️ Configuration Files

### .env.example - Environment Variables

```
# Database
DATABASE_URL=mysql://user:password@localhost:3306/carrent

# Authentication
JWT_SECRET=your-secret-key
JWT_EXPIRY=3600

# Payment (Midtrans)
MIDTRANS_SERVER_KEY=your-server-key
MIDTRANS_CLIENT_KEY=your-client-key

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-password

# Application
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### tsconfig.json - TypeScript Configuration

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@/components/*": ["src/components/*"],
      "@/types/*": ["src/types/*"]
    }
  }
}
```

### next.config.js - Next.js Configuration

```javascript
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [{ hostname: "*.cloudinary.com" }],
  },
};
```

---

## 🧪 Test File Organization

### Mirrors src/ structure

```
__tests__/
├── components/
│   ├── ui/
│   │   └── Button.test.tsx
│   └── features/
│       └── Vehicle/
│           └── VehicleCard.test.tsx
│
├── lib/
│   ├── auth.test.ts
│   └── utils.test.ts
│
├── pages/
│   └── api/
│       └── vehicles.test.ts
│
└── fixtures/
    ├── vehicles.ts        # Mock data
    ├── users.ts
    └── bookings.ts
```

---

## 📦 Dependencies Organization

### package.json Structure

```json
{
  "name": "carrent",
  "version": "1.0.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "jest",
    "lint": "eslint src/",
    "format": "prettier --write src/"
  },
  "dependencies": {
    "next": "14.2.18",
    "react": "^18.2.0",
    "typescript": "^5.3.0",
    "@prisma/client": "^5.7.0",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@testing-library/react": "^14.1.0",
    "jest": "^29.7.0",
    "prettier": "^3.1.0"
  }
}
```

---

## 🗺️ Navigation Examples

### Getting to a Component

```
Want to modify VehicleCard component?
src/components/features/Vehicle/VehicleCard.tsx
Test file:
__tests__/components/features/Vehicle/VehicleCard.test.tsx
```

### Finding an API Endpoint

```
Looking for GET /api/vehicles?
src/pages/api/vehicles/index.ts
Documentation:
docs/BACKEND/API_SPECIFICATION.md
```

### Updating a Database Model

```
Want to modify User model?
prisma/schema.prisma (schema)
docs/BACKEND/ERD.md (documentation)
Create migration: npx prisma migrate dev --name add_user_field
```

---

## ✅ Structure Best Practices

1. **Co-locate related files**: Keep components with their tests
2. **Group by feature**: Organize by business domain first
3. **Keep src/ clean**: Move reusable code to lib/
4. **Clear naming**: File names should describe content
5. **Consistent paths**: Use @/ aliases for imports
6. **Documentation**: Update docs when structure changes

---

## 🔗 Related Documentation

- [DEVELOPMENT_SETUP.md](../DEVELOPMENT/DEVELOPMENT_SETUP.md)
- [FRONTEND_ARCHITECTURE.md](../FRONTEND/FRONTEND_ARCHITECTURE.md)
- [BACKEND_ARCHITECTURE.md](../BACKEND/BACKEND_ARCHITECTURE.md)

---

**Clear structure = Happy developers! 📁**
