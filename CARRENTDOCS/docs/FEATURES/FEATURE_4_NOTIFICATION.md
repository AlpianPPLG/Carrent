# Feature 4: Notification System

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📋 Overview

**Feature**: Real-time Notification System  
**Priority**: P1 (High)  
**Phase**: 1 (MVP)  
**Time Estimate**: 1.5 weeks

### Description

Users receive notifications for booking confirmations, payment status, owner messages, and system alerts. Supports email, in-app, and optional SMS.

---

## 🎯 User Stories

### Story 4.1: Customer Receives Booking Confirmation

**As a** Customer  
**I want to** get notified when booking is confirmed  
**So that** I know my rental is ready

**Acceptance Criteria**:

- [ ] Notification sent immediately after confirmation
- [ ] Email sent with booking details
- [ ] In-app notification visible
- [ ] SMS sent (optional)
- [ ] Contains booking reference & vehicle details

### Story 4.2: Owner Notified of New Booking

**As an** Owner  
**I want to** be notified when customer books my vehicle  
**So that** I can prepare the vehicle

**Acceptance Criteria**:

- [ ] Real-time in-app notification
- [ ] Email with booking details
- [ ] Quick actions available
- [ ] Mark as read/unread

### Story 4.3: Payment Status Updates

**As a** Customer  
**I want to** receive payment confirmation  
**So that** I know payment succeeded

**Acceptance Criteria**:

- [ ] Notification immediately after payment
- [ ] Shows payment reference
- [ ] Payment receipt attached to email
- [ ] In-app notification with payment details

---

## 🗄️ Database Schema

```sql
CREATE TABLE notifications (
  id VARCHAR(36) PRIMARY KEY,
  userId VARCHAR(36) NOT NULL,
  type ENUM('BOOKING', 'PAYMENT', 'REVIEW', 'MESSAGE', 'SYSTEM') NOT NULL,
  title VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  relatedId VARCHAR(36), -- booking ID, payment ID, etc
  relatedType VARCHAR(50), -- 'booking', 'payment', etc
  metadata JSON, -- extra data
  isRead BOOLEAN DEFAULT FALSE,
  readAt DATETIME NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (userId) REFERENCES users(id),
  INDEX idx_userId (userId),
  INDEX idx_isRead (isRead),
  INDEX idx_createdAt (createdAt)
);

CREATE TABLE notification_preferences (
  id VARCHAR(36) PRIMARY KEY,
  userId VARCHAR(36) NOT NULL UNIQUE,
  emailNotifications BOOLEAN DEFAULT TRUE,
  inAppNotifications BOOLEAN DEFAULT TRUE,
  smsNotifications BOOLEAN DEFAULT FALSE,
  bookingNotifications BOOLEAN DEFAULT TRUE,
  paymentNotifications BOOLEAN DEFAULT TRUE,
  reviewNotifications BOOLEAN DEFAULT TRUE,
  messageNotifications BOOLEAN DEFAULT TRUE,
  unsubscribeToken VARCHAR(100),

  FOREIGN KEY (userId) REFERENCES users(id),
  UNIQUE KEY unique_token (unsubscribeToken)
);

CREATE TABLE notification_logs (
  id VARCHAR(36) PRIMARY KEY,
  notificationId VARCHAR(36) NOT NULL,
  channel ENUM('EMAIL', 'SMS', 'IN_APP') NOT NULL,
  status ENUM('SENT', 'FAILED', 'BOUNCE', 'UNSUBSCRIBE') NOT NULL,
  errorMessage TEXT,
  sentAt DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (notificationId) REFERENCES notifications(id)
);
```

---

## 🔌 API Endpoints

### Get Notifications

```
GET /api/notifications?unread=true&page=1&limit=20
Auth: Bearer {token}

Response:
{
  notifications: [
    {
      id: "n-1",
      type: "BOOKING",
      title: "Booking Confirmed",
      message: "Your booking for Toyota Fortuner...",
      isRead: false,
      relatedId: "b-1",
      createdAt: "2024-02-01T10:00:00Z"
    }
  ],
  unreadCount: 5,
  page: 1,
  total: 15
}
```

### Mark as Read

```
PUT /api/notifications/:notificationId/read
Auth: Bearer {token}

Response: { isRead: true }
```

### Get Preferences

```
GET /api/notifications/preferences
Auth: Bearer {token}

Response:
{
  emailNotifications: true,
  inAppNotifications: true,
  smsNotifications: false,
  bookingNotifications: true
}
```

### Update Preferences

```
PUT /api/notifications/preferences
Auth: Bearer {token}

Request:
{
  emailNotifications: true,
  smsNotifications: true
}

Response: { updated: true }
```

---

## 📧 Email Notifications

### Template: Booking Confirmation

```html
<h2>Booking Confirmed! 🎉</h2>

<p>Hi {{customerName}},</p>

<p>Your booking has been confirmed!</p>

<table>
  <tr>
    <td>Booking Reference:</td>
    <td>{{bookingId}}</td>
  </tr>
  <tr>
    <td>Vehicle:</td>
    <td>{{vehicleBrand}} {{vehicleModel}}</td>
  </tr>
  <tr>
    <td>Pickup Date:</td>
    <td>{{pickupDate}}</td>
  </tr>
  <tr>
    <td>Dropoff Date:</td>
    <td>{{dropoffDate}}</td>
  </tr>
  <tr>
    <td>Total Price:</td>
    <td>IDR {{totalPrice}}</td>
  </tr>
</table>

<p>
  <a href="{{bookingDetailsLink}}">View Booking Details</a>
</p>
```

### Template: Payment Receipt

```html
<h2>Payment Receipt</h2>

<p>Thank you for your payment!</p>

<table>
  <tr>
    <td>Transaction ID:</td>
    <td>{{transactionId}}</td>
  </tr>
  <tr>
    <td>Amount:</td>
    <td>IDR {{amount}}</td>
  </tr>
  <tr>
    <td>Status:</td>
    <td>PAID</td>
  </tr>
  <tr>
    <td>Date:</td>
    <td>{{paymentDate}}</td>
  </tr>
</table>
```

---

## 🔔 In-App Notifications

### Notification Component

```typescript
export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Fetch notifications
    fetchNotifications();

    // Listen for real-time notifications
    const ws = new WebSocket(WEBSOCKET_URL);
    ws.onmessage = (event) => {
      const notification = JSON.parse(event.data);
      addNotification(notification);
    };

    return () => ws.close();
  }, []);

  return (
    <div className="notification-center">
      <button className="bell-icon">
        🔔
        {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
      </button>

      <div className="dropdown">
        {notifications.map(notif => (
          <NotificationItem key={notif.id} notification={notif} />
        ))}
      </div>
    </div>
  );
}
```

### Notification Item

```typescript
export function NotificationItem({ notification }: { notification: Notification }) {
  return (
    <div className={`notification-item ${notification.isRead ? 'read' : 'unread'}`}>
      <div className="icon">
        {notification.type === 'BOOKING' && '📖'}
        {notification.type === 'PAYMENT' && '💳'}
        {notification.type === 'REVIEW' && '⭐'}
        {notification.type === 'MESSAGE' && '💬'}
      </div>

      <div className="content">
        <h4>{notification.title}</h4>
        <p>{notification.message}</p>
        <small>{formatTime(notification.createdAt)}</small>
      </div>

      <button
        className="close"
        onClick={() => markAsRead(notification.id)}
      >
        ✕
      </button>
    </div>
  );
}
```

---

## 🚀 Notification Services

### Event Handlers

```typescript
// When booking is confirmed
async function onBookingConfirmed(booking: Booking) {
  // Create notification
  const notification = await createNotification({
    userId: booking.customerId,
    type: 'BOOKING',
    title: 'Booking Confirmed',
    message: `Your booking for ${booking.vehicle.brand} is confirmed`,
    relatedId: booking.id,
    relatedType: 'booking'
  });

  // Send email
  await sendEmail({
    to: booking.customer.email,
    subject: 'Booking Confirmed',
    template: 'booking_confirmation',
    data: booking
  });

  // Send SMS if enabled
  if (booking.customer.preferences.smsNotifications) {
    await sendSMS({
      to: booking.customer.phone,
      message: `Your booking ${booking.id} is confirmed!`
    });
  }

  // Broadcast via WebSocket
  broadcastToUser(booking.customerId, notification);
}

// When payment succeeds
async function onPaymentSuccess(payment: Payment) {
  // Similar flow
  await createNotification({...});
  await sendEmail({...});
  await broadcastToUser(...);
}
```

---

## 🧪 Test Cases

### Unit Tests

```typescript
describe("Notification Service", () => {
  it("should create notification", async () => {
    const notif = await createNotification(data);
    expect(notif.id).toBeDefined();
  });

  it("should send email", async () => {
    await sendEmail(emailData);
    expect(emailService.send).toHaveBeenCalled();
  });

  it("should respect user preferences", async () => {
    user.preferences.emailNotifications = false;
    await onBookingConfirmed(booking);
    expect(emailService.send).not.toHaveBeenCalled();
  });
});
```

---

## 📊 Success Metrics

| Metric                      | Target |
| --------------------------- | ------ |
| Email Delivery Rate         | > 99%  |
| SMS Delivery Rate           | > 95%  |
| In-app Notification Latency | < 1s   |
| Email Open Rate             | > 50%  |
| Unsubscribe Rate            | < 2%   |

---

## 🔐 Privacy

- Users can unsubscribe from any notification type
- One-click unsubscribe in email footer
- Unsubscribe token included in all emails
- GDPR compliant
- No tracking pixels without consent

---

## 🚀 Implementation Roadmap

**Week 1**:

- [ ] Database schema & API endpoints
- [ ] Email service integration
- [ ] Notification creation & storage

**Week 2**:

- [ ] In-app notification component
- [ ] WebSocket real-time updates
- [ ] SMS integration
- [ ] Testing & QA

---

**Keep users informed! 🔔**
