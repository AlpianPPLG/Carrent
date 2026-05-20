# 🚗 CarRent - P2P Vehicle Rental Platform

A modern peer-to-peer vehicle rental platform built with **Next.js 14**, **Prisma ORM**, and **MySQL**. CarRent allows vehicle owners to list their cars and customers to rent them seamlessly.

## ✨ Features

### For Customers (Penyewa)

- 🔐 User authentication with JWT
- 🚗 Browse available vehicles with filters (type, price range, search)
- 📅 Create bookings with date range selection
- 💳 Process payments with automatic approval (development mode)
- ⭐ Rate and review vehicles after rental completion
- 📊 View booking history and statistics
- 🔔 Receive booking and payment notifications

### For Vehicle Owners (Pemilik)

- 📋 Register and manage vehicle fleet
- 📸 Add vehicle details (type, capacity, transmission, pricing)
- 💰 Track revenue and earnings
- 📊 Monitor incoming bookings
- 📈 View vehicle statistics and booking history
- 🔔 Receive customer notifications

### For Administrators

- 👥 Manage users and roles
- 🚗 Oversee all vehicles and bookings
- 📊 System-wide statistics and monitoring
- ✅ Verify user documents

## 🛠 Tech Stack

| Layer               | Technology      | Version |
| ------------------- | --------------- | ------- |
| **Frontend**        | Next.js         | 14.0.4  |
| **UI Framework**    | React           | 18.2.0  |
| **Language**        | TypeScript      | 5.3.3   |
| **Styling**         | Tailwind CSS    | 3.3.6   |
| **Form Management** | React Hook Form | 7.48.0  |
| **Validation**      | Zod             | 3.22.4  |
| **ORM**             | Prisma          | 5.8.0   |
| **Database**        | MySQL           | 8.x     |
| **Authentication**  | JWT + bcryptjs  | -       |

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **MySQL** (v8.x)
- **XAMPP** or MySQL Server running
- **Git**

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Carrent
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="mysql://user:password@localhost:3306/carrent_dev"

# JWT
JWT_SECRET="your-secret-key-here"

# Environment
NODE_ENV="development"
```

**Important:** Replace `user`, `password`, and ensure your MySQL is accessible at `localhost:3306`.

### 4. Setup Database

Generate Prisma Client:

```bash
npm run db:generate
```

Sync schema to database:

```bash
npm run db:push
```

Seed demo data:

```bash
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 📚 Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm start                # Start production server

# Database
npm run db:generate     # Generate Prisma client
npm run db:push         # Sync schema to database
npm run db:seed         # Seed demo data
npm run db:studio       # Open Prisma Studio

# Linting
npm run lint            # Run ESLint
```

## 🗂 Project Structure

```
src/
├── components/
│   ├── atoms/              # Smallest UI building blocks
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Badge.tsx
│   │   ├── Card.tsx
│   │   └── index.ts
│   ├── molecules/          # Composite components
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   ├── BookingForm.tsx
│   │   ├── VehicleCard.tsx
│   │   ├── VehicleFilters.tsx
│   │   └── index.ts
│   ├── organisms/          # Complex components
│   │   ├── CustomerDashboard.tsx
│   │   ├── OwnerDashboard.tsx
│   │   └── index.ts
│   ├── hoc/                # Higher-order components
│   │   └── (Authentication wrappers)
│   └── layouts/            # Page layouts
│       ├── DashboardLayout.tsx
│       └── index.ts
│
├── pages/
│   ├── api/                # Backend API routes
│   │   ├── auth/           # Authentication endpoints
│   │   ├── vehicles/       # Vehicle management
│   │   ├── bookings/       # Booking management
│   │   ├── payments/       # Payment processing
│   │   └── reviews/        # Review management
│   ├── auth/               # Authentication pages
│   ├── vehicles/           # Vehicle pages
│   ├── bookings/           # Booking pages
│   ├── dashboard/          # User dashboard
│   ├── _app.tsx
│   ├── _document.tsx
│   └── index.tsx
│
├── contexts/
│   ├── AuthContext.tsx     # Authentication state management
│   └── ToastContext.tsx    # Toast notifications
│
├── lib/
│   ├── auth.ts             # JWT utilities
│   ├── prisma.ts           # Prisma client singleton
│   └── api-response.ts     # Standardized response formatting
│
├── services/
│   ├── authService.ts      # Auth business logic
│   ├── vehicleService.ts   # Vehicle business logic
│   ├── bookingService.ts   # Booking business logic
│   ├── paymentService.ts   # Payment business logic
│   ├── reviewService.ts    # Review business logic
│   └── notificationService.ts  # Notification logic
│
├── types/
│   ├── api.ts
│   ├── booking.ts
│   ├── user.ts
│   ├── vehicle.ts
│   └── index.ts
│
└── styles/
    └── globals.css

prisma/
├── schema.prisma           # Database schema
├── seed.ts                 # Demo data seed
└── migrations/             # Database migrations

```

## 🔑 API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get authenticated user profile

### Vehicles

- `GET /api/vehicles` - List all vehicles (with pagination, filtering, search)
- `POST /api/vehicles` - Create new vehicle (Owner only)
- `GET /api/vehicles/[id]` - Get vehicle details
- `PUT /api/vehicles/[id]` - Update vehicle (Owner only)
- `DELETE /api/vehicles/[id]` - Delete vehicle (Owner only)
- `GET /api/vehicles/stats` - Get vehicle statistics (Owner only)

### Bookings

- `GET /api/bookings` - List bookings (role-based)
- `POST /api/bookings` - Create booking
- `GET /api/bookings/[id]` - Get booking details
- `PUT /api/bookings/[id]` - Update booking status
- `POST /api/bookings/[id]/cancel` - Cancel booking
- `GET /api/bookings/stats` - Get booking statistics

### Payments

- `POST /api/payments/process` - Process payment
- `GET /api/payments/[bookingId]` - Get payment status
- `POST /api/payments/[bookingId]/verify` - Verify payment
- `GET /api/payments/revenue-stats` - Get revenue statistics (Owner only)

### Reviews

- `GET /api/reviews?vehicleId=xxx` - Get vehicle reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/[id]` - Update review
- `DELETE /api/reviews/[id]` - Delete review

## 👤 User Roles & Features

### CUSTOMER

- Browse vehicles
- Create bookings
- Process payments
- Leave reviews
- View personal dashboard
- Track booking history

### OWNER

- Register vehicles
- Manage vehicle fleet
- Track revenue
- Manage incoming bookings
- View statistics
- Owner-specific dashboard

### ADMIN

- Access all system data
- Manage users
- Manage vehicles
- Manage bookings
- View system statistics

## 🔐 Authentication Flow

1. User registers or logs in
2. Server validates credentials and generates JWT token
3. Token stored in localStorage (client-side)
4. Token sent in Authorization header: `Bearer <token>`
5. Protected routes verify token using `verifyAuthRequest()`
6. Token expires after 7 days

## 💾 Database Schema

### Key Models

- **User** - Users (customer, owner, admin)
- **Vehicle** - Vehicles registered by owners
- **Booking** - Rental bookings
- **Payment** - Payment records
- **Review** - Vehicle reviews and ratings
- **Notification** - User notifications
- **Document** - User documents

### Key Enums

- **UserRole**: CUSTOMER, OWNER, ADMIN
- **VehicleStatus**: ACTIVE, MAINTENANCE, INACTIVE
- **VehicleType**: SEDAN, SUV, MINIVAN, TRUCK, LUXURY
- **BookingStatus**: PENDING_PAYMENT, CONFIRMED, COMPLETED, CANCELLED
- **PaymentStatus**: PENDING, SUCCESS, FAILED
- **Transmission**: MANUAL, AUTOMATIC

## 🧪 Demo Data

The seed script populates the database with:

- **5 Users**: 1 admin, 1 owner, 3 customers
- **2 Vehicles**: Premium sedan and sport SUV
- **Sample Bookings**: Various states
- **Sample Payments**: Success and pending
- **Sample Reviews**: Vehicle ratings

### Demo Credentials

**Admin Account:**

```
Email: admin@carrent.com
Password: password123
```

**Owner Account:**

```
Email: owner@carrent.com
Password: password123
```

**Customer Accounts:**

```
Email: customer1@carrent.com, customer2@carrent.com, customer3@carrent.com
Password: password123
```

## 🎨 UI Components

### Atomic Design Structure

- **Atoms**: Button, Input, Badge, Card
- **Molecules**: LoginForm, RegisterForm, BookingForm, VehicleCard, VehicleFilters
- **Organisms**: CustomerDashboard, OwnerDashboard
- **Layouts**: DashboardLayout

### Tailwind CSS

All components are styled with Tailwind CSS for consistency and responsive design.

## 🚨 Error Handling

The application includes:

- **Input Validation** - Zod schemas on all forms
- **API Error Handling** - Standardized error responses
- **TypeScript Type Safety** - Compile-time error detection
- **User-Friendly Messages** - Localized error messages in Indonesian

## 🔧 Configuration

### Database Configuration

Edit `.env` file:

```env
DATABASE_URL="mysql://user:password@localhost:3306/carrent_dev"
```

### JWT Configuration

Set `JWT_SECRET` in `.env`:

```env
JWT_SECRET="your-super-secret-key"
```

### Payment Configuration

Development mode auto-approves payments. Configure in `paymentService.ts`:

```typescript
// Development: auto-approve
// Production: integrate with payment gateway
```

## 📱 Responsive Design

The application is fully responsive:

- Mobile (< 640px)
- Tablet (640px - 1024px)
- Desktop (> 1024px)

All components use Tailwind CSS breakpoints for responsive layouts.

## 🐛 Troubleshooting

### Database Connection Error

- Ensure MySQL is running
- Check DATABASE_URL in `.env`
- Verify MySQL username and password

### Port Already in Use

```bash
# Kill process on port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:3000 | xargs kill -9
```

### Prisma Client Not Found

```bash
npm run db:generate
```

### Build Errors

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
npm run build
```

## 📖 Documentation

Complete documentation available in `/CARRENTDOCS/docs/`:

- Architecture overview
- API specifications
- Database schema
- Deployment guide
- Development guidelines

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -am 'Add your feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Submit pull request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Developer**: AI Assistant  
**Project**: CarRent P2P Vehicle Rental Platform  
**Created**: May 2026

## 📞 Support

For issues or questions, please open an issue or contact the development team.

---

## 🎯 Project Status

| Component                 | Status         | Notes                        |
| ------------------------- | -------------- | ---------------------------- |
| Frontend Auth             | ✅ Complete    | Login, Register pages        |
| Frontend Vehicle Browsing | ✅ Complete    | List, Detail, Filters        |
| Frontend Booking          | ✅ Complete    | Create booking with pricing  |
| Frontend Dashboard        | ✅ Complete    | Customer & Owner dashboards  |
| Backend API               | ✅ Complete    | All endpoints implemented    |
| Database                  | ✅ Complete    | MySQL schema with migrations |
| Atom Components           | ✅ Complete    | Button, Input, Badge, Card   |
| Testing                   | 🔄 In Progress | -                            |
| Deployment                | 🔄 In Progress | -                            |

---

**Made with ❤️ for seamless vehicle rentals**
