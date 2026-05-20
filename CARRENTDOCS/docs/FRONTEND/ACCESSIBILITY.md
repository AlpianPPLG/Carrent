# Accessibility Guidelines - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## ♿ Accessibility Standards

We follow **WCAG 2.1 Level AA** standards to ensure our application is accessible to everyone.

---

## 👀 Visual Accessibility

### Color Contrast

**Minimum Ratios**:

- **Normal text**: 4.5:1
- **Large text** (18px+): 3:1
- **UI components**: 3:1

**Tools**:

```
- WebAIM Contrast Checker
- Chrome DevTools (Accessibility tab)
- Axe DevTools extension
```

### Color Independence

✅ **Don't rely on color alone**:

```jsx
// ❌ BAD
<div style={{ color: 'red' }}>Error</div>

// ✅ GOOD
<div className="text-error flex items-center gap-2">
  <Icon name="error" />
  Error
</div>
```

### Focus Visibility

```css
/* Always show focus indicators */
button:focus {
  outline: 2px solid #0066ff;
  outline-offset: 2px;
}

/* Not outline: none! */
```

---

## ⌨️ Keyboard Navigation

### Tab Order

```jsx
// ✅ Tab order should be logical
<div>
  <input placeholder="Email" tabIndex="1" />
  <button tabIndex="2">Submit</button>
</div>

// ❌ Don't skip or reverse
<input tabIndex="5" />
<button tabIndex="2" />
```

### Keyboard Shortcuts

```jsx
export function SearchBox() {
  useEffect(() => {
    const handleKeyboard = (e) => {
      // Cmd+K or Ctrl+K to focus search
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyboard);
    return () => window.removeEventListener("keydown", handleKeyboard);
  }, []);

  return (
    <input ref={searchInputRef} placeholder="Search vehicles... (Cmd+K)" />
  );
}
```

### Skip Links

```jsx
export function SkipLink() {
  return (
    <a href="#main-content" className="sr-only focus:not-sr-only">
      Skip to main content
    </a>
  );
}

// Style
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.focus:not-sr-only {
  position: static;
  width: auto;
  height: auto;
}
```

---

## 🔊 Screen Reader Support

### Semantic HTML

```jsx
// ✅ GOOD: Semantic elements
<button>Book Now</button>
<nav>Navigation</nav>
<main>Main content</main>

// ❌ BAD: Non-semantic
<div role="button">Book Now</div>
<div role="navigation">Navigation</div>
<div role="main">Main content</div>
```

### ARIA Labels

```jsx
// Images
<img src="vehicle.jpg" alt="Toyota Fortuner SUV, blue color" />

// Icon buttons
<button aria-label="Close menu">✕</button>

// Hidden labels
<label htmlFor="search" className="sr-only">
  Search vehicles
</label>
<input id="search" />

// Live regions
<div role="status" aria-live="polite">
  Booking confirmed!
</div>

// Form errors
<input aria-invalid="true" aria-describedby="error-message" />
<span id="error-message" role="alert">
  Email is required
</span>
```

### Landmark Regions

```jsx
export function Layout() {
  return (
    <>
      <header>
        <h1>CARRENT</h1>
        <nav>Navigation</nav>
      </header>

      <main>
        <section>Featured Vehicles</section>
        <article>Vehicle Details</article>
      </main>

      <aside>
        <nav>Filters</nav>
      </aside>

      <footer>
        <nav>Footer links</nav>
      </footer>
    </>
  );
}
```

---

## 📋 Form Accessibility

### Labels

```jsx
// ✅ GOOD: Associated labels
<label htmlFor="email">Email</label>
<input id="email" type="email" />

// ❌ BAD: Unassociated labels
<label>Email</label>
<input type="email" />
```

### Required Fields

```jsx
// ✅ GOOD: Mark required clearly
<label htmlFor="name">
  Name
  <span aria-label="required">*</span>
</label>
<input id="name" required aria-required="true" />

// ❌ BAD: Vague
<label>Name*</label>
<input />
```

### Error Messages

```jsx
export function FormField({ label, error, ...props }) {
  const errorId = useId();

  return (
    <div>
      <label>{label}</label>
      <input
        {...props}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <span id={errorId} role="alert" className="text-error">
          {error}
        </span>
      )}
    </div>
  );
}
```

---

## 🎨 UI Component Accessibility

### Buttons

```jsx
// ✅ GOOD
<button
  onClick={handleClick}
  aria-label="Book vehicle"
  aria-pressed={isActive}
>
  Book Now
</button>

// ❌ BAD
<div onClick={handleClick}>Book Now</div>
```

### Links vs Buttons

```jsx
// Link: Navigates
<a href="/vehicles">View all vehicles</a>

// Button: Triggers action
<button onClick={openModal}>Filter results</button>
```

### Dropdowns

```jsx
export function Dropdown() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        Filter by type
      </button>

      {isOpen && (
        <ul role="listbox">
          <li role="option" aria-selected={selected === "suv"}>
            SUV
          </li>
          <li role="option" aria-selected={selected === "sedan"}>
            Sedan
          </li>
        </ul>
      )}
    </div>
  );
}
```

### Modals

```jsx
export function Modal({ isOpen, onClose, title, children }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-hidden={!isOpen}
    >
      <div className="modal-header">
        <h2 id="modal-title">{title}</h2>
        <button aria-label="Close modal" onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="modal-body">{children}</div>
    </div>
  );
}
```

---

## 📱 Mobile Accessibility

### Touch Targets

```css
/* Minimum 44px × 44px */
button {
  min-width: 44px;
  min-height: 44px;
  padding: 12px 16px;
}

/* Spacing between targets */
button + button {
  margin-left: 8px;
}
```

### Text Sizing

```jsx
// Respect user's font size preference
:root {
  font-size: 16px; /* Default */
}

@media (prefers-reduced-motions) {
  * {
    animation: none !important;
    transition: none !important;
  }
}
```

---

## 🎬 Motion & Animation

### Respect User Preferences

```css
/* Reduce motion for users who prefer it */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

### Avoid Flashing

```
❌ DON'T: Anything flashing more than 3 times per second
❌ DON'T: Flash occupying >25% of screen
✅ DO: Keep flashing <3Hz if necessary
```

---

## 🧪 Testing for Accessibility

### Automated Testing

```bash
# Using Axe for automated testing
npm install --save-dev @axe-core/react

# In test file
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

it('should not have accessibility violations', async () => {
  const { container } = render(<VehicleCard {...props} />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

### Manual Testing

1. **Keyboard Navigation**
   - Tab through all interactive elements
   - Can you reach everything with keyboard?
   - Can you activate with Enter/Space?

2. **Screen Reader Testing**
   - Use NVDA (Windows), JAWS, or VoiceOver (Mac)
   - Can you understand all content?
   - Are labels clear?

3. **Color Contrast**
   - Check with WebAIM Contrast Checker
   - All text meets 4.5:1 ratio?

4. **Zoom Testing**
   - Zoom to 200%
   - Can you still use the site?
   - No horizontal scroll?

---

## 📋 Accessibility Checklist

- [ ] Semantic HTML used
- [ ] ARIA labels where needed
- [ ] Color contrast > 4.5:1
- [ ] Keyboard navigation works
- [ ] Focus indicators visible
- [ ] Images have alt text
- [ ] Form labels associated
- [ ] Error messages clear
- [ ] Touch targets > 44px
- [ ] Motion respects preferences
- [ ] Tested with screen reader
- [ ] Zoom to 200% works
- [ ] No keyboard traps

---

## 🔗 Resources

### Standards

- [WCAG 2.1](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)

### Tools

- [Axe DevTools](https://www.deque.com/axe/devtools/)
- [WebAIM](https://webaim.org/)
- [NVDA Screen Reader](https://www.nvaccess.org/)

### Testing

- [jest-axe](https://github.com/nickcolley/jest-axe)
- [Playwright Accessibility](https://playwright.dev/docs/api/class-accessibility)

---

## 📚 Related Documentation

- [COMPONENT_LIBRARY.md](COMPONENT_LIBRARY.md)
- [UI_UX_GUIDELINES.md](UI_UX_GUIDELINES.md)

---

**Accessibility = Inclusion for everyone! ♿**
