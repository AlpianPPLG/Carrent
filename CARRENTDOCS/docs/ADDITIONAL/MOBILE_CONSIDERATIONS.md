# Mobile App Considerations - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📱 Mobile Strategy

### Phase 1: Web-Only MVP (Current)

- Responsive web app
- Works on mobile browsers
- PWA capabilities

### Phase 2: Native Apps (Future)

- React Native mobile apps
- iOS & Android
- Offline capability

---

## 🎯 Progressive Web App (PWA)

### Configuration

```json
// public/manifest.json
{
  "name": "CARRENT - Vehicle Rental",
  "short_name": "CARRENT",
  "description": "Easy vehicle rental marketplace",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#0066FF",
  "orientation": "portrait-primary",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    }
  ],
  "screenshots": [
    {
      "src": "/screenshot-540.png",
      "sizes": "540x720",
      "type": "image/png",
      "form_factor": "narrow"
    }
  ]
}
```

### Service Worker

```typescript
// public/sw.js
const CACHE_NAME = "carrent-v1";
const ASSETS = ["/", "/index.html", "/styles.css", "/app.js"];

// Install event
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    }),
  );
});

// Fetch event - Network first, fallback to cache
self.addEventListener("fetch", (event) => {
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Cache successful response
        const cache = caches.open(CACHE_NAME);
        cache.then((c) => c.put(event.request, response.clone()));
        return response;
      })
      .catch(() => {
        // Fallback to cache
        return caches.match(event.request);
      }),
  );
});
```

### Install

```typescript
// pages/_app.tsx
import { useEffect } from 'react';

export default function App() {
  useEffect(() => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js');
    }
  }, []);

  return <YourApp />;
}
```

---

## 📲 Mobile UI Patterns

### Responsive Layout

```typescript
// components/MobileLayout.tsx
import { useMediaQuery } from '@/hooks/useMediaQuery';

export function MobileLayout({ children }) {
  const isMobile = useMediaQuery('(max-width: 768px)');

  return (
    <div className={isMobile ? 'mobile-layout' : 'desktop-layout'}>
      {children}
    </div>
  );
}
```

### Touch-Friendly Buttons

```typescript
// components/MobileButton.tsx
export function MobileButton({ children, onClick, ...props }) {
  return (
    <button
      onClick={onClick}
      className="px-4 py-3 rounded-lg text-center min-h-[44px]"
      style={{
        minWidth: '44px',
        minHeight: '44px',
      }}
      {...props}
    >
      {children}
    </button>
  );
}
```

### Mobile Navigation

```typescript
// components/MobileNav.tsx
export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t">
      <div className="flex justify-around py-2">
        <NavItem icon={<HomeIcon />} label="Home" href="/" />
        <NavItem icon={<SearchIcon />} label="Search" href="/search" />
        <NavItem icon={<BookingIcon />} label="Bookings" href="/bookings" />
        <NavItem icon={<UserIcon />} label="Profile" href="/profile" />
      </div>
    </nav>
  );
}
```

---

## 🚀 React Native Roadmap

### Phase 2.1: Project Setup

```bash
# Create React Native app
npx create-expo-app carrent-mobile

# Install dependencies
npm install @react-navigation/native @react-navigation/bottom-tabs
npm install expo-font expo-splash-screen
npm install axios zustand
npm install @react-native-async-storage/async-storage
npm install react-native-gesture-handler react-native-reanimated
```

### Project Structure

```
carrent-mobile/
├── app.json
├── app.tsx
├── src/
│   ├── screens/
│   │   ├── VehicleListScreen.tsx
│   │   ├── VehicleDetailScreen.tsx
│   │   ├── BookingScreen.tsx
│   │   ├── PaymentScreen.tsx
│   │   └── ProfileScreen.tsx
│   ├── components/
│   │   ├── VehicleCard.tsx
│   │   ├── BookingForm.tsx
│   │   └── ReviewModal.tsx
│   ├── services/
│   │   ├── api.ts
│   │   └── storage.ts
│   ├── store/
│   │   ├── authStore.ts
│   │   └── bookingStore.ts
│   └── theme/
│       └── colors.ts
```

### Basic Navigation

```typescript
// App.tsx
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function VehicleStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="VehicleList"
        component={VehicleListScreen}
      />
      <Stack.Screen
        name="VehicleDetail"
        component={VehicleDetailScreen}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen
          name="Home"
          component={VehicleStack}
          options={{ tabBarIcon: () => <HomeIcon /> }}
        />
        <Tab.Screen
          name="Bookings"
          component={BookingListScreen}
          options={{ tabBarIcon: () => <BookingIcon /> }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ tabBarIcon: () => <UserIcon /> }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
```

---

## 🔐 Mobile Security

### Secure Storage

```typescript
// src/services/secureStorage.ts
import * as SecureStore from "expo-secure-store";

export class SecureStorage {
  static async setToken(token: string) {
    await SecureStore.setItemAsync("auth_token", token);
  }

  static async getToken(): Promise<string | null> {
    return await SecureStore.getItemAsync("auth_token");
  }

  static async removeToken() {
    await SecureStore.deleteItemAsync("auth_token");
  }
}
```

### API Security

```typescript
// src/services/api.ts
import axios from "axios";
import * as SecureStore from "expo-secure-store";

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
});

// Add token to headers
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle unauthorized
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync("auth_token");
      // Redirect to login
    }
    return Promise.reject(error);
  },
);

export default api;
```

### SSL Pinning

```typescript
// src/services/certPinner.ts
import { fetch as expoFetch } from "expo-fetch";

export function createPinnedFetch() {
  return expoFetch.configure({
    pinning: {
      domains: ["api.carrent.com"],
      certificates: ["sha256/xxxxx"], // Your cert hash
    },
  });
}
```

---

## 📊 Mobile-Specific Features

### Offline-First Capability

```typescript
// src/store/bookingStore.ts
import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface BookingStore {
  pendingBookings: Booking[];
  addPendingBooking: (booking: Booking) => Promise<void>;
  syncPendingBookings: () => Promise<void>;
}

export const useBookingStore = create<BookingStore>((set, get) => ({
  pendingBookings: [],

  addPendingBooking: async (booking) => {
    const pending = get().pendingBookings;
    pending.push({ ...booking, synced: false });
    set({ pendingBookings: pending });
    await AsyncStorage.setItem("pending_bookings", JSON.stringify(pending));
  },

  syncPendingBookings: async () => {
    const pending = get().pendingBookings;

    for (const booking of pending) {
      try {
        await api.post("/bookings", booking);
        // Mark as synced
      } catch (error) {
        // Keep for retry
      }
    }
  },
}));
```

### Push Notifications

```typescript
// src/services/notifications.ts
import * as Notifications from "expo-notifications";

export async function setupNotifications() {
  const { status } = await Notifications.requestPermissionsAsync();

  if (status !== "granted") {
    console.log("Notification permission denied");
    return;
  }

  // Get device token
  const token = (await Notifications.getExpoPushTokenAsync()).data;

  // Send to backend
  await api.post("/notifications/register-device", { token });
}

// Handle notification
Notifications.addNotificationResponseReceivedListener((response) => {
  const { bookingId } = response.notification.request.content.data;
  // Navigate to booking
});
```

---

## 🎨 Theme & Branding

### Tailored Design System

```typescript
// src/theme/colors.ts
export const colors = {
  primary: "#0066FF",
  secondary: "#FF6B35",
  success: "#00C853",
  warning: "#FFC107",
  error: "#F44336",

  neutral: {
    100: "#F5F5F5",
    200: "#EEEEEE",
    300: "#E0E0E0",
    400: "#BDBDBD",
    500: "#9E9E9E",
    600: "#757575",
    700: "#616161",
    800: "#424242",
    900: "#212121",
  },
};

// src/theme/spacing.ts
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};
```

---

## 📈 Performance Optimization

### Image Optimization

```typescript
// Use optimized images
import { Image } from 'react-native';

<Image
  source={{ uri: 'https://carrent.com/vehicle-optimized.jpg' }}
  style={{ width: 200, height: 150 }}
  resizeMode="contain"
/>
```

### Code Splitting

```typescript
// Use lazy loading
import { lazy, Suspense } from 'react';

const AdminScreen = lazy(() => import('./AdminScreen'));

<Suspense fallback={<LoadingSpinner />}>
  <AdminScreen />
</Suspense>
```

---

## 🧪 Testing Mobile App

### Unit Tests

```bash
npm install --save-dev @testing-library/react-native jest
```

### E2E Tests

```typescript
// e2e/bookingFlow.e2e.ts
import { by, element, expect as detoxExpect } from "detox";

describe("Booking Flow", () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  it("should complete booking", async () => {
    // Tap search
    await element(by.id("search_button")).tap();

    // Enter dates
    await element(by.id("pickup_date")).typeText("01-03-2024");

    // Tap book button
    await element(by.id("book_button")).tap();

    // Verify confirmation
    await detoxExpect(element(by.text("Booking Confirmed"))).toBeVisible();
  });
});
```

---

## 📱 Device Support

### Target Devices

| Device          | Screen Size | API Level   |
| --------------- | ----------- | ----------- |
| iPhone 12/13/14 | 6.1"        | iOS 15+     |
| iPhone SE       | 4.7"        | iOS 15+     |
| Samsung S22     | 6.1"        | Android 11+ |
| Budget Android  | 5.5"        | Android 9+  |

---

## 🚀 Distribution

### App Store Release

```
1. TestFlight (Beta Testing)
2. App Store Submission (Review)
3. Release to Production

Timeline: 1-2 weeks per platform
```

### Android

```
1. Google Play Internal Testing Track
2. Google Play Closed Testing Track
3. Google Play Release

Timeline: 2-4 hours review
```

---

## 📚 Related Documentation

- [FRONTEND_ARCHITECTURE.md](../FRONTEND/FRONTEND_ARCHITECTURE.md)
- [UI_UX_GUIDELINES.md](../FRONTEND/UI_UX_GUIDELINES.md)
- [RESPONSIVE_DESIGN.md](../FRONTEND/RESPONSIVE_DESIGN.md)

---

**Mobile-first thinking for all platforms! 📱**
