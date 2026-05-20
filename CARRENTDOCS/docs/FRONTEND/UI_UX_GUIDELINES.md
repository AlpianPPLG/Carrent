# UI/UX Guidelines - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🎨 Design System

### Color Palette

```
Primary Colors
├─ Primary Blue: #2563EB
├─ Secondary Blue: #1E40AF
└─ Accent: #F59E0B

Semantic Colors
├─ Success: #10B981
├─ Error: #EF4444
├─ Warning: #F59E0B
└─ Info: #3B82F6

Neutral Colors
├─ Black: #000000
├─ Dark Gray: #374151
├─ Gray: #9CA3AF
├─ Light Gray: #E5E7EB
└─ White: #FFFFFF
```

### Typography

```
Headlines
├─ H1: 36px, Bold, Line Height 1.2
├─ H2: 28px, Bold, Line Height 1.3
├─ H3: 24px, Semibold, Line Height 1.4
└─ H4: 20px, Semibold, Line Height 1.5

Body
├─ Body Large: 16px, Regular
├─ Body: 14px, Regular
└─ Small: 12px, Regular

Font Family: Inter, -apple-system, BlinkMacSystemFont, sans-serif
```

### Spacing

```
8px Grid System
├─ xs: 4px
├─ sm: 8px
├─ md: 16px
├─ lg: 24px
├─ xl: 32px
└─ 2xl: 48px
```

### Border Radius

```
├─ None: 0px
├─ Small: 4px
├─ Medium: 8px
├─ Large: 12px
└─ Full: 9999px
```

---

## 🎯 Component Design

### Button Variants

**Primary Button**

- Background: #2563EB
- Text: White
- Hover: #1E40AF
- Disabled: #9CA3AF

**Secondary Button**

- Background: #E5E7EB
- Text: #374151
- Hover: #D1D5DB
- Disabled: #F3F4F6

**Danger Button**

- Background: #EF4444
- Text: White
- Hover: #DC2626
- Disabled: #FECACA

### Input Styles

```
Default State:
├─ Border: 1px #D1D5DB
├─ Background: White
└─ Border Radius: 8px

Focus State:
├─ Border: 2px #2563EB
├─ Shadow: 0 0 0 3px rgba(37, 99, 235, 0.1)
└─ Outline: None

Error State:
├─ Border: 2px #EF4444
└─ Color: #DC2626
```

---

## 📐 Responsive Breakpoints

```
Mobile:    320px - 479px
Tablet:    480px - 768px
Desktop:   769px - 1024px
Large:     1025px - 1440px
XL:        1441px+
```

### Mobile-First Approach

```css
/* Mobile first */
.container {
  width: 100%;
  padding: 16px;
}

/* Tablet and up */
@media (min-width: 768px) {
  .container {
    width: 90%;
    padding: 24px;
  }
}

/* Desktop and up */
@media (min-width: 1024px) {
  .container {
    max-width: 1200px;
    margin: 0 auto;
  }
}
```

---

## ♿ Accessibility

### WCAG 2.1 AA Compliance

```
✅ Color Contrast
   - Normal text: 4.5:1
   - Large text: 3:1

✅ Touch Targets
   - Minimum size: 44x44px

✅ Focus Indicators
   - Visible focus ring
   - 2px solid #2563EB

✅ Keyboard Navigation
   - Tab through interactive elements
   - Enter/Space to activate

✅ Screen Readers
   - Proper ARIA labels
   - Semantic HTML
```

### Forms Accessibility

```html
<!-- ✅ Good -->
<label htmlFor="email">Email Address</label>
<input id="email" type="email" aria-required="true" />

<!-- ❌ Bad -->
<input type="email" />
```

---

## 🎬 Animations

### Motion Principles

```
- Meaningful: Every animation serves a purpose
- Responsive: Quick animations (<300ms)
- Consistent: Same animation patterns throughout
```

### Common Animations

```css
/* Fade In */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* Slide Up */
@keyframes slideUp {
  from {
    transform: translateY(16px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Scale */
@keyframes scale {
  from {
    transform: scale(0.95);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
```

---

## 🌙 Dark Mode

### Dark Mode Colors

```
Background: #111827
Surface: #1F2937
Border: #374151
Text Primary: #F3F4F6
Text Secondary: #D1D5DB
```

### Implementation

```typescript
// tailwind.config.ts
export default {
  darkMode: "class",
  theme: {
    colors: {
      light: {
        bg: "#FFFFFF",
        text: "#000000",
      },
      dark: {
        bg: "#111827",
        text: "#F3F4F6",
      },
    },
  },
};
```

---

## 📱 Mobile Interactions

### Touch-Friendly Design

```
✅ Button size: 44px minimum
✅ Spacing between buttons: 16px
✅ Long-press for context menu
✅ Swipe gestures clearly indicated
✅ No hover-only states
```

### Mobile Navigation

```
├─ Bottom navigation bar
├─ Maximum 5 main items
├─ Clear active indicator
└─ Icons + labels for clarity
```

---

## 📚 Related Documentation

- [COMPONENT_LIBRARY.md](COMPONENT_LIBRARY.md) - Component catalog
- [STYLING_GUIDE.md](STYLING_GUIDE.md) - Tailwind patterns
- [RESPONSIVE_DESIGN.md](RESPONSIVE_DESIGN.md) - Mobile design

---

**Design with accessibility and user experience in mind! 🎨**
