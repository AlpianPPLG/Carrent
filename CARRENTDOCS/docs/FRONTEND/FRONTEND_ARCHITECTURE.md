# Frontend Architecture - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Status**: Planning

---

## Overview

Dokumentasi arsitektur frontend Next.js 14 untuk CARRENT menggunakan pattern Atomic Design dan React Context untuk state management.

---

## 🏗️ Folder Structure

```
src/
├── components/           # Reusable components
│   ├── atoms/           # Smallest building blocks
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   └── Badge.tsx
│   │
│   ├── molecules/       # Combination of atoms
│   │   ├── FormField.tsx
│   │   ├── SearchBar.tsx
│   │   ├── VehicleCard.tsx
│   │   └── BookingCard.tsx
│   │
│   ├── organisms/       # Complex components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── VehicleGrid.tsx
│   │   └── BookingForm.tsx
│   │
│   ├── layouts/         # Page layouts
│   │   ├── MainLayout.tsx
│   │   ├── DashboardLayout.tsx
│   │   └── AuthLayout.tsx
│   │
│   └── hoc/            # Higher-order components
│       ├── withAuth.tsx
│       └── withRole.tsx
│
├── contexts/           # Global state
│   ├── AuthContext.tsx
│   ├── ToastContext.tsx
│   └── ThemeContext.tsx
│
├── pages/              # Next.js pages
│   ├── _app.tsx
│   ├── _document.tsx
│   ├── index.tsx       # Home page
│   ├── auth/
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── reset-password.tsx
│   ├── dashboard/
│   │   ├── index.tsx
│   │   ├── bookings/
│   │   ├── profile/
│   │   └── vehicles/   # For owners
│   ├── vehicles/
│   │   ├── index.tsx
│   │   └── [id].tsx
│   ├── bookings/
│   │   ├── [id].tsx
│   │   └── confirmation.tsx
│   └── api/           # API routes (backend)
│
├── lib/               # Utilities & helpers
│   ├── api-client.ts
│   ├── auth.ts
│   ├── utils.ts
│   └── validations.ts
│
├── styles/           # Global styles
│   └── globals.css
│
└── types/            # TypeScript types
    ├── user.ts
    ├── vehicle.ts
    ├── booking.ts
    └── api.ts
```

---

## 🎨 Component Architecture - Atomic Design

### Level 1: Atoms (Basic UI Elements)

```typescript
// components/atoms/Button.tsx
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

export function Button({ variant = 'primary', size = 'md', ...props }: ButtonProps) {
  return (
    <button
      className={`btn btn-${variant} btn-${size}`}
      {...props}
    >
      {props.children}
    </button>
  );
}
```

**Atom Components**:

- Button
- Input
- Label
- Badge
- Icon
- Text
- Link
- Loading spinner
- Card

### Level 2: Molecules (Atom Combinations)

```typescript
// components/molecules/FormField.tsx
interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function FormField({ label, error, required, children }: FormFieldProps) {
  return (
    <div className="form-field">
      <Label required={required}>{label}</Label>
      {children}
      {error && <p className="text-error">{error}</p>}
    </div>
  );
}
```

**Molecule Components**:

- FormField
- SearchBar
- VehicleCard
- BookingCard
- ReviewCard
- UserCard

### Level 3: Organisms (Complex Components)

```typescript
// components/organisms/BookingForm.tsx
export function BookingForm() {
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    location: '',
  });

  return (
    <form>
      <FormField label="Start Date">
        <Input type="date" {...formData} />
      </FormField>
      {/* More fields */}
      <Button>Book Vehicle</Button>
    </form>
  );
}
```

**Organism Components**:

- Header/Navigation
- Sidebar
- VehicleGrid/List
- BookingForm
- DataTable
- Modal
- Drawer

### Level 4: Layouts (Page Templates)

```typescript
// components/layouts/MainLayout.tsx
export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="layout">
      <Header />
      <main className="content">
        {children}
      </main>
      <Footer />
    </div>
  );
}

// Usage in page
export default function HomePage() {
  return (
    <MainLayout>
      <h1>Welcome to CARRENT</h1>
    </MainLayout>
  );
}
```

**Layout Components**:

- MainLayout
- DashboardLayout
- AuthLayout
- AdminLayout

---

## 🧠 State Management - React Context

### Auth Context

```typescript
// contexts/AuthContext.tsx
interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'CUSTOMER' | 'OWNER' | 'ADMIN';
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      setUser(data.user);
      localStorage.setItem('token', data.accessToken);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, error, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

### Toast Context

```typescript
// contexts/ToastContext.tsx
interface Toast {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (type: Toast["type"], message: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => removeToast(id), 3000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return { toasts, addToast, removeToast };
}
```

---

## 📱 Pages Structure

### Public Pages

```typescript
// pages/index.tsx - Homepage
export default function Home() {
  return (
    <MainLayout>
      {/* Hero section, featured vehicles, etc */}
    </MainLayout>
  );
}

// pages/vehicles/index.tsx - Vehicle listing
export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState([]);

  useEffect(() => {
    fetchVehicles();
  }, []);

  return (
    <MainLayout>
      <SearchBar />
      <VehicleGrid vehicles={vehicles} />
    </MainLayout>
  );
}

// pages/vehicles/[id].tsx - Vehicle detail
export default function VehicleDetailPage({ id }: { id: string }) {
  return (
    <MainLayout>
      <VehicleDetail vehicleId={id} />
      <ReviewSection vehicleId={id} />
      <BookingForm vehicleId={id} />
    </MainLayout>
  );
}
```

### Protected Pages

```typescript
// pages/dashboard/index.tsx - User dashboard
export default function Dashboard() {
  const { user } = useAuth();

  if (!user) {
    return <redirect to="/auth/login" />;
  }

  return (
    <DashboardLayout>
      {user.role === 'CUSTOMER' && <CustomerDashboard />}
      {user.role === 'OWNER' && <OwnerDashboard />}
      {user.role === 'ADMIN' && <AdminDashboard />}
    </DashboardLayout>
  );
}
```

### Auth Pages

```typescript
// pages/auth/login.tsx
export default function LoginPage() {
  const { login, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(email, password);
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit}>
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-error">{error}</p>}
        <Button type="submit">Login</Button>
      </form>
    </AuthLayout>
  );
}
```

---

## 🛂 Route Protection - HOC

```typescript
// components/hoc/withAuth.tsx
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/router';

export function withAuth<P extends object>(
  Component: React.ComponentType<P>
) {
  return function ProtectedComponent(props: P) {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    if (isLoading) return <LoadingSpinner />;

    if (!user) {
      router.push('/auth/login');
      return null;
    }

    return <Component {...props} />;
  };
}

// withRole.tsx - Role-based protection
export function withRole<P extends object>(
  Component: React.ComponentType<P>,
  requiredRoles: string[]
) {
  return function ProtectedComponent(props: P) {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    if (isLoading) return <LoadingSpinner />;

    if (!user || !requiredRoles.includes(user.role)) {
      router.push('/');
      return null;
    }

    return <Component {...props} />;
  };
}

// Usage
export default withAuth(withRole(AdminDashboard, ['ADMIN']));
```

---

## 🎨 Styling - Tailwind CSS

### Naming Conventions

```typescript
// Use utility classes
<div className="flex items-center justify-between gap-4 p-6">
  {/* content */}
</div>

// Extract to components for reuse
const buttonClasses = "px-4 py-2 rounded bg-primary text-white hover:bg-primary-dark";

// Use CSS modules for complex styling
import styles from './Component.module.css';
<div className={styles.container}></div>
```

### Custom Configuration

```typescript
// tailwind.config.ts
import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#FF6B35",
        secondary: "#004E89",
        success: "#06A77D",
        error: "#D62828",
      },
      spacing: {
        gutter: "1rem",
        section: "4rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
```

---

## 🔌 API Integration

### API Client

```typescript
// lib/api-client.ts
class ApiClient {
  private baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const token = localStorage.getItem("token");

    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    return response.json();
  }

  get<T>(endpoint: string) {
    return this.request<T>(endpoint);
  }

  post<T>(endpoint: string, data: any) {
    return this.request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }
}

export const apiClient = new ApiClient();
```

### Usage

```typescript
// In component
useEffect(() => {
  const fetchVehicles = async () => {
    try {
      const data = await apiClient.get("/api/vehicles?type=SEDAN");
      setVehicles(data);
    } catch (error) {
      console.error(error);
    }
  };

  fetchVehicles();
}, []);
```

---

## 📚 Related Documentation

- [UI_UX_GUIDELINES.md](UI_UX_GUIDELINES.md) - Design system
- [COMPONENT_LIBRARY.md](COMPONENT_LIBRARY.md) - Component catalog
- [RESPONSIVE_DESIGN.md](RESPONSIVE_DESIGN.md) - Mobile design

---

**Next**: Read [UI_UX_GUIDELINES.md](UI_UX_GUIDELINES.md) for design guidelines.
