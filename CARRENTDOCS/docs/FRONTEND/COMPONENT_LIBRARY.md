# Component Library - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Framework**: React 18 + TypeScript + Tailwind CSS

---

## 📚 Component Hierarchy

```
Design System
├─ Atoms (Basic building blocks)
├─ Molecules (Simple combinations)
├─ Organisms (Complex combinations)
└─ Layouts (Page layouts)
```

---

## ⚛️ Atom Components

### Button

```typescript
interface ButtonProps {
  variant?: "primary" | "secondary" | "danger";
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "medium",
  disabled = false,
  onClick,
  children,
}: ButtonProps) {
  // Implementation
}
```

**Variants**:

- Primary (Blue background)
- Secondary (Gray background)
- Danger (Red background)

**Sizes**:

- Small: 8px padding, 12px font
- Medium: 12px padding, 14px font
- Large: 16px padding, 16px font

---

### Input

```typescript
interface InputProps {
  type?: "text" | "email" | "password" | "number";
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
  label?: string;
  required?: boolean;
}

export function Input({
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  label,
  required = false,
}: InputProps) {
  // Implementation
}
```

---

### Badge

```typescript
interface BadgeProps {
  variant?: "default" | "success" | "warning" | "error" | "info";
  children: React.ReactNode;
}

export function Badge({ variant = "default", children }: BadgeProps) {
  // Implementation
}
```

**Variants**:

- Default: Gray
- Success: Green
- Warning: Orange
- Error: Red
- Info: Blue

---

### Card

```typescript
interface CardProps {
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  clickable?: boolean;
}

export function Card({
  title,
  children,
  footer,
  clickable = false,
}: CardProps) {
  // Implementation
}
```

---

## 🧬 Molecule Components

### FormField

```typescript
interface FormFieldProps {
  label: string;
  inputProps: InputProps;
  helperText?: string;
}

export function FormField({ label, inputProps, helperText }: FormFieldProps) {
  // Wraps Input with label and helper text
}
```

---

### SearchBar

```typescript
interface SearchBarProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  onClear?: () => void;
}

export function SearchBar({
  placeholder = "Search...",
  onSearch,
  onClear,
}: SearchBarProps) {
  // Implementation
}
```

---

### VehicleCard

```typescript
interface VehicleCardProps {
  vehicle: Vehicle;
  onSelect: () => void;
}

export function VehicleCard({ vehicle, onSelect }: VehicleCardProps) {
  // Shows vehicle photo, name, price, rating
}
```

---

## 🧪 Organism Components

### Header/Navigation

```typescript
interface HeaderProps {
  user?: User;
  onLogout?: () => void;
}

export function Header({ user, onLogout }: HeaderProps) {
  // Logo, search, navigation menu, user profile
}
```

---

### Sidebar

```typescript
interface SidebarProps {
  items: MenuItem[];
  active?: string;
  onSelect: (item: MenuItem) => void;
}

export function Sidebar({ items, active, onSelect }: SidebarProps) {
  // Navigation menu for dashboards
}
```

---

### BookingForm

```typescript
interface BookingFormProps {
  vehicle: Vehicle;
  onSubmit: (booking: BookingData) => void;
}

export function BookingForm({ vehicle, onSubmit }: BookingFormProps) {
  // Date picker, addon selection, terms acceptance
}
```

---

### DataTable

```typescript
interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  onSort?: (column: string) => void;
  pagination?: PaginationProps;
}

export function DataTable<T>({
  columns,
  data,
  onSort,
  pagination,
}: DataTableProps<T>) {
  // Sortable, paginated table
}
```

---

## 📐 Layout Components

### MainLayout

```typescript
interface MainLayoutProps {
  header?: React.ReactNode;
  sidebar?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function MainLayout({
  header,
  sidebar,
  children,
  footer,
}: MainLayoutProps) {
  // Standard layout with header, sidebar, content, footer
}
```

---

### AuthLayout

```typescript
interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  // Centered form layout for auth pages
}
```

---

## 🎨 Component Library File Structure

```
src/components/
├── atoms/
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Badge.tsx
│   ├── Card.tsx
│   └── index.ts
│
├── molecules/
│   ├── FormField.tsx
│   ├── SearchBar.tsx
│   ├── VehicleCard.tsx
│   └── index.ts
│
├── organisms/
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── BookingForm.tsx
│   ├── DataTable.tsx
│   └── index.ts
│
├── layouts/
│   ├── MainLayout.tsx
│   ├── AuthLayout.tsx
│   └── index.ts
│
└── hoc/
    ├── withAuth.tsx
    ├── withRole.tsx
    └── index.ts
```

---

## 📦 Usage Example

```typescript
import {
  Button,
  Input,
  FormField,
  MainLayout
} from '@/components';

export function VehicleListPage() {
  const [search, setSearch] = useState('');

  return (
    <MainLayout header={<Header />} sidebar={<Sidebar />}>
      <div className="space-y-4">
        <FormField
          label="Search Vehicles"
          inputProps={{
            placeholder: 'Enter vehicle name...',
            value: search,
            onChange: setSearch
          }}
        />

        <div className="grid grid-cols-3 gap-4">
          {vehicles.map(v => (
            <VehicleCard
              key={v.id}
              vehicle={v}
              onSelect={() => router.push(`/vehicles/${v.id}`)}
            />
          ))}
        </div>

        <Button onClick={handleLoadMore}>Load More</Button>
      </div>
    </MainLayout>
  );
}
```

---

## 🔧 Tailwind CSS Integration

All components use Tailwind CSS utility classes:

```typescript
const buttonStyles = {
  primary: "bg-blue-600 hover:bg-blue-700 text-white",
  secondary: "bg-gray-200 hover:bg-gray-300 text-gray-900",
  danger: "bg-red-600 hover:bg-red-700 text-white",
};
```

---

## 📚 Related Documentation

- [UI_UX_GUIDELINES.md](UI_UX_GUIDELINES.md) - Design system
- [STYLING_GUIDE.md](STYLING_GUIDE.md) - Tailwind patterns
- [FRONTEND_ARCHITECTURE.md](FRONTEND_ARCHITECTURE.md) - Folder structure

---

**Build consistent, accessible components! 🎨**
