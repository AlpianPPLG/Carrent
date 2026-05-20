# Responsive Design Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📱 Breakpoints

### Desktop-First Approach

```css
/* Desktop (default) - 1024px and up */
/* No media query needed */

/* Tablet - 768px to 1023px */
@media (max-width: 1023px) {
}

/* Mobile - 320px to 767px */
@media (max-width: 767px) {
}

/* Small Mobile - 320px to 480px */
@media (max-width: 480px) {
}
```

### Tailwind Breakpoints

```
sm   : 640px   (mobile landscape)
md   : 768px   (tablet)
lg   : 1024px  (laptop)
xl   : 1280px  (desktop)
2xl  : 1536px  (large desktop)
```

---

## 🎨 Layout Patterns

### Mobile-First Grid

**Desktop (4 columns)**

```jsx
<div className="grid grid-cols-4 gap-4">{/* 4 columns on desktop */}</div>
```

**Tablet (2 columns)**

```jsx
<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
  {/* 2 columns on mobile, 4 on desktop */}
</div>
```

**Mobile (1 column)**

```jsx
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
  {/* 1 column on mobile, 2 on tablet, 4 on desktop */}
</div>
```

### Flexible Spacing

```jsx
<div className="p-2 sm:p-4 md:p-6 lg:p-8">
  {/* Padding: 8px mobile → 16px tablet → 24px desktop → 32px large */}
</div>
```

### Text Scaling

```jsx
<h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl">
  {/* Mobile: 24px → Tablet: 30px → Desktop: 36px → Large: 48px */}
</h1>
```

---

## 🚗 Vehicle Card - Responsive

### Desktop (3 columns)

```
┌─────────────────────────────────────────┐
│ ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│ │ Vehicle │ │ Vehicle │ │ Vehicle │   │
│ │   Card  │ │   Card  │ │   Card  │   │
│ └─────────┘ └─────────┘ └─────────┘   │
└─────────────────────────────────────────┘
```

### Tablet (2 columns)

```
┌──────────────────────────────┐
│ ┌──────────┐ ┌──────────┐   │
│ │ Vehicle  │ │ Vehicle  │   │
│ │   Card   │ │   Card   │   │
│ └──────────┘ └──────────┘   │
│ ┌──────────┐ ┌──────────┐   │
│ │ Vehicle  │ │ Vehicle  │   │
│ │   Card   │ │   Card   │   │
│ └──────────┘ └──────────┘   │
└──────────────────────────────┘
```

### Mobile (1 column)

```
┌──────────────────────┐
│  ┌────────────────┐  │
│  │   Vehicle      │  │
│  │     Card       │  │
│  └────────────────┘  │
│  ┌────────────────┐  │
│  │   Vehicle      │  │
│  │     Card       │  │
│  └────────────────┘  │
└──────────────────────┘
```

### Code

```jsx
export function VehicleGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {vehicles.map((vehicle) => (
        <VehicleCard key={vehicle.id} vehicle={vehicle} />
      ))}
    </div>
  );
}
```

---

## 🔍 Navigation - Responsive

### Desktop (Horizontal)

```
┌─────────────────────────────────────────┐
│ LOGO  Home  Vehicles  Bookings  Profile │
└─────────────────────────────────────────┘
```

### Mobile (Hamburger Menu)

```
┌──────────────────────────┐
│ ☰ LOGO        🔔 Profile │
└──────────────────────────┘

Tap ☰:
┌──────────────────────────┐
│ × CARRENT                │
├──────────────────────────┤
│ 🏠 Home                  │
│ 🚗 Vehicles              │
│ 📖 Bookings              │
│ ⚙️ Settings              │
│ 🚪 Logout                │
└──────────────────────────┘
```

### Code

```jsx
export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:flex gap-8">
        <Link href="/">Home</Link>
        <Link href="/vehicles">Vehicles</Link>
        <Link href="/bookings">Bookings</Link>
        <UserProfile />
      </nav>

      {/* Mobile Navigation */}
      <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
        ☰
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-white">
          <Link href="/">Home</Link>
          <Link href="/vehicles">Vehicles</Link>
          <Link href="/bookings">Bookings</Link>
          <UserProfile />
        </div>
      )}
    </>
  );
}
```

---

## 📝 Form - Responsive

### Desktop (2 columns)

```
┌─────────────────────────────┐
│ ┌──────────┐  ┌──────────┐ │
│ │ Brand    │  │ Model    │ │
│ └──────────┘  └──────────┘ │
│ ┌──────────────────────────┐│
│ │ Price                    ││
│ └──────────────────────────┘│
└─────────────────────────────┘
```

### Mobile (1 column)

```
┌───────────────────┐
│ ┌───────────────┐ │
│ │ Brand         │ │
│ └───────────────┘ │
│ ┌───────────────┐ │
│ │ Model         │ │
│ └───────────────┘ │
│ ┌───────────────┐ │
│ │ Price         │ │
│ └───────────────┘ │
└───────────────────┘
```

### Code

```jsx
export function VehicleForm() {
  return (
    <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Input label="Brand" name="brand" />
      <Input label="Model" name="model" />
      <Input label="Price" name="price" className="md:col-span-2" />
      <Button type="submit" className="md:col-span-2">
        Save
      </Button>
    </form>
  );
}
```

---

## 📊 Tables - Responsive

### Desktop (Full Table)

```
┌────────┬──────────┬────────┬─────────┐
│ Vehicle│ Price    │ Rating │ Action  │
├────────┼──────────┼────────┼─────────┤
│ Toyota │ IDR 500k │ 4.5 ⭐ │ Edit    │
└────────┴──────────┴────────┴─────────┘
```

### Mobile (Cards)

```
┌──────────────────┐
│ Vehicle: Toyota  │
│ Price: IDR 500k  │
│ Rating: 4.5 ⭐   │
│ [Edit] [Delete]  │
└──────────────────┘
```

### Code

```jsx
export function VehicleTable() {
  return (
    <>
      {/* Desktop Table */}
      <table className="hidden md:table w-full">
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Price</th>
            <th>Rating</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {vehicles.map((v) => (
            <tr key={v.id}>
              <td>{v.brand}</td>
              <td>{formatCurrency(v.price)}</td>
              <td>{v.rating}</td>
              <td>
                <Button>Edit</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {vehicles.map((v) => (
          <Card key={v.id}>
            <p>Vehicle: {v.brand}</p>
            <p>Price: {formatCurrency(v.price)}</p>
            <p>Rating: {v.rating}</p>
            <Button>Edit</Button>
          </Card>
        ))}
      </div>
    </>
  );
}
```

---

## 📲 Touch Targets

### Mobile Sizing

```
Minimum touch target: 44px × 44px

✅ Good
<button className="p-3 text-lg">Submit</button>

❌ Bad
<button className="p-1 text-xs">Submit</button>
```

### Spacing Between Touch Targets

```
Minimum spacing: 8px between buttons

✅ Good
<div className="flex gap-2">
  <Button>Cancel</Button>
  <Button>Submit</Button>
</div>

❌ Bad
<div className="flex gap-0">
  <Button>Cancel</Button>
  <Button>Submit</Button>
</div>
```

---

## 🖼️ Images - Responsive

### Responsive Image Sizing

```jsx
<img src={vehicle.image} alt={vehicle.brand} className="w-full h-auto" />
```

### Picture Element

```jsx
<picture>
  <source media="(min-width: 1024px)" srcSet={desktopImage} />
  <source media="(min-width: 768px)" srcSet={tabletImage} />
  <img src={mobileImage} alt="Vehicle" />
</picture>
```

### Next.js Image Component

```jsx
import Image from "next/image";

<Image
  src={vehicle.image}
  alt={vehicle.brand}
  width={800}
  height={600}
  responsive
  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
/>;
```

---

## ⌨️ Input - Responsive

### Mobile Considerations

```jsx
<input
  type="text"
  inputMode="text"
  // Prevents zoom on iOS
  className="text-base" // Minimum 16px for iOS
/>

<input
  type="email"
  inputMode="email"
  // Shows email keyboard
/>

<input
  type="tel"
  inputMode="tel"
  // Shows phone keyboard
/>
```

---

## 🧪 Testing Responsive Design

### Use DevTools

1. Chrome DevTools: Cmd+Shift+M
2. Responsive Design Mode
3. Test all breakpoints
4. Test orientations (portrait/landscape)

### Browser Sizes to Test

- Mobile: 375px × 667px (iPhone)
- Mobile: 320px × 568px (older iPhone)
- Tablet: 768px × 1024px (iPad)
- Desktop: 1920px × 1080px (laptop)

### Devices to Test

- iPhone (various sizes)
- iPad (various sizes)
- Android phones
- Android tablets

---

## ✅ Responsive Design Checklist

- [ ] All breakpoints tested
- [ ] Text is readable on mobile
- [ ] Touch targets are 44px minimum
- [ ] Images scale properly
- [ ] No horizontal scroll
- [ ] Navigation is accessible
- [ ] Forms are usable on mobile
- [ ] Performance is good on slow networks

---

## 📚 Related Documentation

- [FRONTEND_ARCHITECTURE.md](../FRONTEND/FRONTEND_ARCHITECTURE.md)
- [UI_UX_GUIDELINES.md](../FRONTEND/UI_UX_GUIDELINES.md)
- [COMPONENT_LIBRARY.md](../FRONTEND/COMPONENT_LIBRARY.md)

---

**Mobile-first design = Better UX for everyone! 📱**
