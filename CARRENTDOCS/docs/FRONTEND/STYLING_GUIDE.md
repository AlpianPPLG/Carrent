# Tailwind CSS Styling Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🎨 Color System

### Primary Colors

```
Primary Blue: #0066FF (brand color)
  light:   #E6F0FF
  dark:    #0052CC

Secondary Teal: #00D9FF
  light:   #E0FFFD
  dark:    #00A8CC

Accent Orange: #FF6B35
  light:   #FFE6D5
  dark:    #CC4400
```

### Semantic Colors

```
Success Green:   #10B981 (✅ success, confirmation)
Warning Yellow:  #F59E0B (⚠️ warning, caution)
Error Red:       #EF4444 (❌ error, critical)
Info Blue:       #3B82F6 (ℹ️ information, notice)

Light Gray:      #F3F4F6 (backgrounds)
Medium Gray:     #D1D5DB (borders)
Dark Gray:       #374151 (text)
```

### Tailwind Configuration

```typescript
// tailwind.config.ts
module.exports = {
  theme: {
    colors: {
      primary: {
        50: "#E6F0FF",
        500: "#0066FF",
        900: "#0052CC",
      },
      secondary: {
        50: "#E0FFFD",
        500: "#00D9FF",
        900: "#00A8CC",
      },
      // ... other colors
    },
  },
};
```

---

## 📏 Typography

### Font Families

```
Heading Font: Inter (sans-serif)
Body Font: Inter (sans-serif)
Code Font: Fira Code (monospace)
```

### Font Sizes & Weights

| Class | Size | Weight | Use Case           |
| ----- | ---- | ------ | ------------------ |
| h1    | 36px | 700    | Page titles        |
| h2    | 28px | 700    | Section headers    |
| h3    | 24px | 600    | Subsection headers |
| h4    | 20px | 600    | Card titles        |
| h5    | 16px | 600    | Button text        |
| body  | 16px | 400    | Regular text       |
| small | 14px | 400    | Labels             |
| tiny  | 12px | 400    | Metadata           |

### Tailwind Classes

```jsx
// Headings
<h1 className="text-4xl font-bold">Page Title</h1>
<h2 className="text-3xl font-bold">Section Title</h2>
<h3 className="text-2xl font-semibold">Subsection</h3>

// Body text
<p className="text-base font-normal">Regular text</p>
<small className="text-sm font-normal">Small text</small>

// Emphasized
<strong className="font-semibold">Emphasized text</strong>
<em className="italic">Italic text</em>
```

---

## 🎨 Spacing

### Spacing Scale

```
xs: 4px    (tight spacing)
sm: 8px    (small spacing)
md: 16px   (medium spacing)
lg: 24px   (large spacing)
xl: 32px   (extra large spacing)
2xl: 48px  (huge spacing)
```

### Common Patterns

```jsx
// Padding
<div className="p-4">All sides: 16px</div>
<div className="px-4">Horizontal: 16px</div>
<div className="py-4">Vertical: 16px</div>

// Margin
<div className="m-4">All sides: 16px</div>
<div className="mx-auto">Center horizontally</div>
<div className="mt-4">Top margin: 16px</div>

// Gap (flex/grid)
<div className="flex gap-4">Items with 16px gap</div>
<div className="grid gap-4">Grid with 16px gap</div>
```

---

## 🎯 Button Styles

### Primary Button

```jsx
export function PrimaryButton({
  children,
  disabled,
  onClick
}: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="px-6 py-2 bg-primary-500 text-white font-semibold rounded-lg hover:bg-primary-900 disabled:bg-gray-400 transition"
    >
      {children}
    </button>
  );
}
```

### Secondary Button

```jsx
export function SecondaryButton({
  children,
  disabled,
  onClick
}: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="px-6 py-2 border-2 border-primary-500 text-primary-500 font-semibold rounded-lg hover:bg-primary-50 disabled:opacity-50 transition"
    >
      {children}
    </button>
  );
}
```

### Danger Button

```jsx
<button className="px-6 py-2 bg-error-500 text-white font-semibold rounded-lg hover:bg-error-700">
  Delete
</button>
```

---

## 📝 Form Styling

### Input Field

```jsx
export function Input({ label, error, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-gray-700">
        {label}
      </label>
      <input
        {...props}
        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-base"
      />
      {error && <span className="text-sm text-error-500">{error}</span>}
    </div>
  );
}
```

### Textarea

```jsx
<textarea
  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
  rows={5}
/>
```

### Checkbox

```jsx
<label className="flex items-center gap-2 cursor-pointer">
  <input
    type="checkbox"
    className="w-5 h-5 accent-primary-500 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
  />
  <span className="text-sm">Accept terms</span>
</label>
```

### Select

```jsx
<select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500">
  <option>Choose...</option>
  <option>Option 1</option>
</select>
```

---

## 🎴 Card Component

```jsx
export function Card({
  title,
  children,
  action,
  className = ''
}: CardProps) {
  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      {title && (
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="space-y-4">{children}</div>
    </div>
  );
}
```

### Usage

```jsx
<Card title="Vehicle Details">
  <p>Brand: Toyota</p>
  <p>Price: IDR 500,000/day</p>
</Card>
```

---

## 🎨 Badge Component

```jsx
export function Badge({
  children,
  variant = 'default',
  size = 'md'
}: BadgeProps) {
  const variants = {
    default: 'bg-primary-100 text-primary-900',
    success: 'bg-success-100 text-success-900',
    warning: 'bg-warning-100 text-warning-900',
    error: 'bg-error-100 text-error-900',
  };

  const sizes = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <span className={`${variants[variant]} ${sizes[size]} rounded-full font-semibold`}>
      {children}
    </span>
  );
}
```

### Usage

```jsx
<Badge variant="success">Active</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="error">Cancelled</Badge>
```

---

## 📱 Responsive Patterns

```jsx
// Stack vertically on mobile, horizontally on desktop
<div className="flex flex-col md:flex-row gap-4">
  <div className="flex-1">Left</div>
  <div className="flex-1">Right</div>
</div>

// Grid: 1 column mobile, 2 tablet, 3 desktop
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* items */}
</div>

// Hide on mobile, show on desktop
<div className="hidden md:block">Desktop only</div>
```

---

## 🎨 Dark Mode

### Enable Dark Mode

```typescript
// tailwind.config.ts
module.exports = {
  darkMode: "class",
};
```

### Usage

```jsx
<button className="bg-white dark:bg-gray-900 text-black dark:text-white">
  Toggle Theme
</button>
```

---

## ⚡ Utility Classes Reference

### Display

```
block, inline-block, inline, flex, grid, hidden
```

### Flexbox

```
flex-row, flex-col, flex-wrap
justify-start, justify-center, justify-between
items-start, items-center, items-end
gap-2, gap-4, gap-6
```

### Grid

```
grid-cols-1, grid-cols-2, grid-cols-3
gap-4, gap-6, gap-8
```

### Positioning

```
relative, absolute, fixed, sticky
top-0, right-0, bottom-0, left-0
```

### Sizing

```
w-full, w-1/2, w-1/3
h-auto, h-full
aspect-square, aspect-video
```

### Border & Radius

```
border, border-2, border-4
rounded-lg, rounded-full
border-gray-300
```

### Shadows

```
shadow-sm, shadow-md, shadow-lg
```

### Opacity

```
opacity-0, opacity-50, opacity-100
```

---

## 🎯 Best Practices

✅ **Do**:

- Use semantic color names (primary, success, error)
- Keep spacing consistent
- Use responsive classes for mobile-first
- Extract repeated patterns to components
- Use Tailwind's @apply for DRY code

❌ **Don't**:

- Use inline styles
- Hardcode color values
- Nest too many Tailwind classes
- Create custom CSS when Tailwind has utilities
- Ignore accessibility (contrast, focus states)

---

## 📚 Related Documentation

- [UI_UX_GUIDELINES.md](UI_UX_GUIDELINES.md)
- [COMPONENT_LIBRARY.md](COMPONENT_LIBRARY.md)
- [RESPONSIVE_DESIGN.md](RESPONSIVE_DESIGN.md)

---

**Utility-first CSS = Faster development! 🚀**
