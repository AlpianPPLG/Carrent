# Payment Integration Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 💳 Payment Gateway: Midtrans

### Setup

#### 1. Create Midtrans Account

```
Visit: https://midtrans.com
Sign up for business account
Complete verification process
Get Merchant ID and API Keys
```

#### 2. API Keys Configuration

```env
# .env.local
MIDTRANS_MERCHANT_ID=M123456789
MIDTRANS_SERVER_KEY=SB-Mid-xxxxxxxxxxxxxxxxxxxx
MIDTRANS_CLIENT_KEY=SB-Mid-xxxxxxxxxxxxxxxxxxxx
MIDTRANS_ENVIRONMENT=sandbox
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=SB-Mid-xxxxxxxxxxxxxxxxxxxx
```

---

## 🔧 Backend Integration

### Midtrans SDK Setup

```bash
npm install midtrans-client
```

### Initialize Client

```typescript
// src/lib/midtrans.ts
import midtransClient from "midtrans-client";

const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_ENVIRONMENT === "production",
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

const core = new midtransClient.CoreApi({
  isProduction: process.env.MIDTRANS_ENVIRONMENT === "production",
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

export { snap, core };
```

---

## 💰 Payment API Endpoints

### 1. Create Payment

```typescript
// pages/api/payments/create.ts
import { snap } from "@/lib/midtrans";
import prisma from "@/lib/prisma";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { bookingId } = req.body;
    const user = req.user; // From auth middleware

    // Get booking
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { vehicle: true },
    });

    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    // Create transaction
    const parameter = {
      transaction_details: {
        order_id: bookingId,
        gross_amount: booking.totalPrice,
      },
      credit_card: {
        secure: true,
      },
      customer_details: {
        first_name: user.name,
        email: user.email,
        phone: user.phone,
      },
      item_details: [
        {
          id: booking.vehicleId,
          price: booking.dailyPrice,
          quantity: booking.rentalDays,
          name: `${booking.vehicle.brand} ${booking.vehicle.model}`,
        },
      ],
    };

    // Get Snap Token
    const transaction = await snap.createTransaction(parameter);
    const token = transaction.token;

    // Save payment record
    await prisma.payment.create({
      data: {
        bookingId,
        amount: booking.totalPrice,
        method: "MIDTRANS",
        status: "PENDING",
        transactionId: transaction.transaction_id,
        midtransToken: token,
      },
    });

    res.status(200).json({
      token,
      redirectUrl: transaction.redirect_url,
    });
  } catch (error) {
    console.error("Payment creation error:", error);
    res.status(500).json({ error: "Payment creation failed" });
  }
}
```

### 2. Verify Payment

```typescript
// pages/api/payments/verify.ts
import { snap } from "@/lib/midtrans";
import prisma from "@/lib/prisma";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { orderId } = req.body;

    // Get transaction status from Midtrans
    const transaction = await snap.transaction.status(orderId);

    res.status(200).json({
      status: transaction.transaction_status,
      transactionId: transaction.transaction_id,
    });
  } catch (error) {
    res.status(500).json({ error: "Verification failed" });
  }
}
```

### 3. Webhook Handler

```typescript
// pages/api/payments/webhook.ts
import { core } from "@/lib/midtrans";
import prisma from "@/lib/prisma";
import logger from "@/lib/logger";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const orderId = req.body.order_id;
    const statusCode = req.body.status_code;
    const transactionStatus = req.body.transaction_status;

    // Verify signature
    const key = process.env.MIDTRANS_SERVER_KEY;
    const signatureKey = req.body.signature_key;
    const expectedSignatureKey = require("crypto")
      .createHash("sha512")
      .update(`${orderId}${statusCode}${key}`)
      .digest("hex");

    if (signatureKey !== expectedSignatureKey) {
      return res.status(403).json({ error: "Invalid signature" });
    }

    // Update payment status
    const payment = await prisma.payment.findFirst({
      where: { bookingId: orderId },
    });

    if (!payment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    // Map Midtrans status to app status
    let appStatus = "PENDING";
    if (transactionStatus === "settlement") {
      appStatus = "SUCCESS";
    } else if (transactionStatus === "deny" || transactionStatus === "cancel") {
      appStatus = "FAILED";
    }

    // Update payment
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: appStatus,
        midtransStatus: transactionStatus,
        verifiedAt: new Date(),
      },
    });

    // Update booking status if payment successful
    if (appStatus === "SUCCESS") {
      await prisma.booking.update({
        where: { id: orderId },
        data: { status: "CONFIRMED" },
      });

      // Create notification
      await prisma.notification.create({
        data: {
          userId: payment.customerId,
          type: "PAYMENT_SUCCESS",
          title: "Payment Confirmed",
          message: "Your booking payment has been confirmed",
          bookingId: orderId,
        },
      });

      logger.info({
        event: "PAYMENT_SUCCESS",
        bookingId: orderId,
        amount: payment.amount,
      });
    }

    res.status(200).json({ status: "ok" });
  } catch (error) {
    logger.error({
      event: "WEBHOOK_ERROR",
      error: error.message,
    });
    res.status(500).json({ error: "Webhook processing failed" });
  }
}
```

---

## 🎨 Frontend Integration

### Snap Payment UI

```typescript
// components/PaymentModal.tsx
import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    snap: any;
  }
}

export function PaymentModal({ bookingId, onSuccess, onError }) {
  const snapScriptUrl = 'https://app.midtrans.com/snap/snap.js';
  const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;

  useEffect(() => {
    // Load Snap script
    const script = document.createElement('script');
    script.src = snapScriptUrl;
    script.setAttribute('data-client-key', clientKey);
    script.async = true;

    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [clientKey]);

  const handlePayment = async () => {
    try {
      // Get token from backend
      const response = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId }),
      });

      const { token } = await response.json();

      // Open Snap UI
      window.snap.pay(token, {
        onSuccess: (result) => {
          console.log('Payment success:', result);
          onSuccess(result);
        },
        onPending: (result) => {
          console.log('Payment pending:', result);
        },
        onError: (result) => {
          console.error('Payment error:', result);
          onError(result);
        },
        onClose: () => {
          console.log('Payment closed');
        },
      });
    } catch (error) {
      onError(error);
    }
  };

  return (
    <button
      onClick={handlePayment}
      className="bg-blue-600 text-white px-6 py-2 rounded"
    >
      Pay Now
    </button>
  );
}
```

### Payment Status Component

```typescript
// components/PaymentStatus.tsx
import { useEffect, useState } from 'react';

export function PaymentStatus({ bookingId }) {
  const [status, setStatus] = useState<'pending' | 'success' | 'failed'>('pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      const response = await fetch(`/api/payments/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: bookingId }),
      });

      const data = await response.json();
      setStatus(data.status === 'settlement' ? 'success' : data.status);
      setLoading(false);
    };

    const interval = setInterval(checkStatus, 3000);

    return () => clearInterval(interval);
  }, [bookingId]);

  if (loading) return <div>Checking payment status...</div>;

  return (
    <div className={`p-4 rounded ${
      status === 'success' ? 'bg-green-100' :
      status === 'failed' ? 'bg-red-100' :
      'bg-yellow-100'
    }`}>
      {status === 'success' && '✅ Payment successful!'}
      {status === 'failed' && '❌ Payment failed'}
      {status === 'pending' && '⏳ Payment pending'}
    </div>
  );
}
```

---

## 🔄 Payment Flow Diagram

```
User: "Pay Now"
  ↓
Backend: Create payment → Get Snap token
  ↓
Frontend: Open Snap UI
  ↓
User: Complete payment
  ↓
Midtrans: Process payment
  ↓
Webhook: Send payment status
  ↓
Backend: Update booking + payment
  ↓
Frontend: Show confirmation
  ↓
Notification: Send to user
```

---

## 🧪 Testing

### Sandbox Mode

```env
MIDTRANS_ENVIRONMENT=sandbox
```

### Test Card Numbers

| Card Type       | Number              | Status  |
| --------------- | ------------------- | ------- |
| Visa            | 4811 1111 1111 1114 | Success |
| Mastercard      | 5555 5555 5555 4444 | Success |
| Visa (Declined) | 4000 0000 0000 0002 | Denied  |

### Test OTP

```
OTP: 123456
```

---

## 🔐 Security Best Practices

### Server-Side Payment

```typescript
// Always create payment on server
// Never pass amount from client
const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
const amount = booking.totalPrice; // From DB, not client
```

### Verify Webhook Signature

```typescript
// Always verify webhook signature
const expectedSignature = createHash("sha512")
  .update(`${orderId}${statusCode}${serverKey}`)
  .digest("hex");

if (signature !== expectedSignature) {
  throw new Error("Invalid webhook signature");
}
```

### Log All Transactions

```typescript
// Log for audit
await prisma.payment.create({
  data: {
    bookingId,
    amount,
    status: "PENDING",
    method: "MIDTRANS",
    createdBy: userId,
    ipAddress: req.socket.remoteAddress,
  },
});
```

---

## 🚀 Production Checklist

- [ ] Switch to production API keys
- [ ] Enable 3D Secure
- [ ] Set up production webhook URL
- [ ] Test payment flow end-to-end
- [ ] Configure refund policy
- [ ] Set up payment analytics
- [ ] Monitor failed payments
- [ ] Alert on webhook failures
- [ ] Document refund process

---

## 📞 Support & Documentation

- [Midtrans Documentation](https://docs.midtrans.com/)
- [Snap Integration Guide](https://docs.midtrans.com/en/snap/overview)
- [API Reference](https://api-docs.midtrans.com/)

---

## 📚 Related Documentation

- [FEATURE_2_BOOKING_SYSTEM.md](../FEATURES/FEATURE_2_BOOKING_SYSTEM.md)
- [SECURITY_GUIDELINES.md](../SECURITY/SECURITY_GUIDELINES.md)
- [API_SPECIFICATION.md](../BACKEND/API_SPECIFICATION.md)

---

**Secure payments = Happy customers! 💳**
