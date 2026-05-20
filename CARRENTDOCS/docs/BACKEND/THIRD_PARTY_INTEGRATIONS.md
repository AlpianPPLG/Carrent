# Third-Party Integrations Guide - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 🔗 Integration Overview

| Service   | Purpose           | Provider        | Cost             |
| --------- | ----------------- | --------------- | ---------------- |
| Payment   | Process payments  | Midtrans        | 2.9% + ¥Rp 0     |
| Email     | Send emails       | SendGrid        | Free - $100/mo   |
| SMS       | Send SMS          | Twilio          | $0.0075/SMS      |
| Storage   | File storage      | AWS S3          | $0.023/GB        |
| Logging   | Log aggregation   | Papertrail      | Free - $199/mo   |
| Analytics | User analytics    | Mixpanel        | Free - $999/mo   |
| Maps      | Location services | Google Maps API | $7/1000 requests |

---

## 📧 Email: SendGrid

### Setup

```bash
npm install @sendgrid/mail
```

### Configuration

```typescript
// src/lib/sendgrid.ts
import sgMail from "@sendgrid/mail";

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export async function sendEmail({
  to,
  subject,
  html,
  from = "noreply@carrent.com",
}) {
  try {
    await sgMail.send({
      to,
      from,
      subject,
      html,
    });
  } catch (error) {
    console.error("Email send error:", error);
    throw error;
  }
}
```

### Email Templates

```typescript
// Booking confirmation
await sendEmail({
  to: booking.customer.email,
  subject: "Booking Confirmed!",
  html: `
    <h1>Your booking is confirmed</h1>
    <p>Booking ID: ${booking.id}</p>
    <p>Vehicle: ${booking.vehicle.brand} ${booking.vehicle.model}</p>
    <p>Pickup: ${booking.pickupDate}</p>
    <p>Dropoff: ${booking.dropoffDate}</p>
  `,
});
```

---

## 📱 SMS: Twilio

### Setup

```bash
npm install twilio
```

### Configuration

```typescript
// src/lib/twilio.ts
import twilio from "twilio";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN,
);

export async function sendSMS(to: string, message: string) {
  try {
    await client.messages.create({
      from: process.env.TWILIO_PHONE_NUMBER,
      to,
      body: message,
    });
  } catch (error) {
    console.error("SMS send error:", error);
    throw error;
  }
}
```

### SMS Notifications

```typescript
// Booking reminder
await sendSMS(
  booking.customer.phone,
  `Reminder: Your rental pickup is tomorrow at 10 AM. Vehicle: ${booking.vehicle.brand}`,
);
```

---

## 🗺️ Maps: Google Maps API

### Setup

```bash
npm install @googlemaps/js-client-library
```

### Frontend: Display Map

```typescript
// components/VehicleMap.tsx
import { GoogleMap, Marker } from '@react-google-maps/api';

export function VehicleMap({ location }) {
  return (
    <GoogleMap
      zoom={13}
      center={location}
      mapContainerStyle={{ width: '100%', height: '400px' }}
    >
      <Marker position={location} />
    </GoogleMap>
  );
}
```

### Backend: Reverse Geocoding

```typescript
// src/lib/maps.ts
import axios from "axios";

export async function getAddressFromCoordinates(lat: number, lng: number) {
  const response = await axios.get(
    "https://maps.googleapis.com/maps/api/geocode/json",
    {
      params: {
        latlng: `${lat},${lng}`,
        key: process.env.GOOGLE_MAPS_API_KEY,
      },
    },
  );

  return response.data.results[0]?.formatted_address;
}

export async function getCoordinatesFromAddress(address: string) {
  const response = await axios.get(
    "https://maps.googleapis.com/maps/api/geocode/json",
    {
      params: {
        address,
        key: process.env.GOOGLE_MAPS_API_KEY,
      },
    },
  );

  const result = response.data.results[0];
  return {
    lat: result.geometry.location.lat,
    lng: result.geometry.location.lng,
  };
}
```

---

## 📦 Storage: AWS S3

### Setup

```bash
npm install aws-sdk
```

### Configuration

```typescript
// src/lib/s3.ts
import AWS from "aws-sdk";

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
});

export async function uploadFile(file: Buffer, fileName: string) {
  const params = {
    Bucket: process.env.AWS_S3_BUCKET,
    Key: `vehicles/${Date.now()}-${fileName}`,
    Body: file,
    ContentType: "image/jpeg",
  };

  return new Promise((resolve, reject) => {
    s3.upload(params, (err, data) => {
      if (err) reject(err);
      resolve(data.Location);
    });
  });
}

export async function deleteFile(fileKey: string) {
  const params = {
    Bucket: process.env.AWS_S3_BUCKET,
    Key: fileKey,
  };

  return new Promise((resolve, reject) => {
    s3.deleteObject(params, (err, data) => {
      if (err) reject(err);
      resolve(data);
    });
  });
}
```

### File Upload Handler

```typescript
// pages/api/upload.ts
import { uploadFile } from "@/lib/s3";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const file = req.files.file;
    const url = await uploadFile(file.data, file.name);

    res.json({ url });
  } catch (error) {
    res.status(500).json({ error: "Upload failed" });
  }
}
```

---

## 📊 Analytics: Mixpanel

### Setup

```bash
npm install mixpanel
```

### Configuration

```typescript
// src/lib/analytics.ts
import mixpanel from "mixpanel";

const mp = mixpanel.init(process.env.MIXPANEL_TOKEN);

export async function trackEvent(
  userId: string,
  eventName: string,
  properties: object,
) {
  mp.track(eventName, {
    distinct_id: userId,
    ...properties,
  });
}

export async function setUserProperties(userId: string, properties: object) {
  mp.people.set(userId, properties);
}
```

### Event Tracking

```typescript
// Track booking creation
await trackEvent(userId, "booking_created", {
  vehicleId: booking.vehicleId,
  price: booking.totalPrice,
  days: booking.rentalDays,
});

// Track payment success
await trackEvent(userId, "payment_success", {
  bookingId: booking.id,
  amount: payment.amount,
  method: "midtrans",
});

// Set user properties
await setUserProperties(userId, {
  name: user.name,
  email: user.email,
  role: user.role,
  created_at: user.createdAt,
});
```

---

## 🔍 Logging: Papertrail

### Setup

```bash
npm install winston-papertrail
```

### Configuration

```typescript
// src/lib/logger.ts
import winston from "winston";
import Papertrail from "winston-papertrail";

const papertrail = new Papertrail({
  host: process.env.PAPERTRAIL_HOST,
  port: process.env.PAPERTRAIL_PORT,
  program: "carrent-api",
});

const logger = winston.createLogger({
  transports: [new winston.transports.Console(), papertrail],
});

export default logger;
```

---

## 🔐 Secret Management: AWS Secrets Manager

### Setup

```bash
npm install @aws-sdk/client-secrets-manager
```

### Usage

```typescript
// src/lib/secrets.ts
import {
  SecretsManagerClient,
  GetSecretValueCommand,
} from "@aws-sdk/client-secrets-manager";

const client = new SecretsManagerClient({ region: "ap-southeast-1" });

export async function getSecret(secretName: string) {
  const command = new GetSecretValueCommand({ SecretId: secretName });
  const response = await client.send(command);
  return JSON.parse(response.SecretString);
}

// Usage
const midtransKeys = await getSecret("carrent/midtrans");
const sendgridKey = await getSecret("carrent/sendgrid");
```

---

## 📞 Support & Notifications: Intercom

### Setup

```bash
npm install intercom-client
```

### Configuration

```typescript
// src/lib/intercom.ts
import { Client } from "intercom-client";

const client = new Client({
  token: process.env.INTERCOM_ACCESS_TOKEN,
});

export async function createContact(user: User) {
  return client.contacts.create({
    email: user.email,
    name: user.name,
    custom_attributes: {
      user_id: user.id,
      role: user.role,
      phone: user.phone,
    },
  });
}

export async function sendMessage(userId: string, message: string) {
  return client.messages.create({
    email_address: user.email,
    message_type: "email",
    subject: "CARRENT Support",
    body: message,
  });
}
```

---

## 🔗 Integration Checklist

- [ ] All API keys stored in environment variables
- [ ] Webhook URLs configured in provider settings
- [ ] Rate limits understood and respected
- [ ] Error handling implemented
- [ ] Logging enabled for debugging
- [ ] Webhook signature verification implemented
- [ ] Fallback mechanisms for failures
- [ ] Monitoring alerts configured
- [ ] Documentation updated
- [ ] Integration tested in staging

---

## ⚠️ Common Issues

### SendGrid Email Not Sending

```typescript
// Check: API key is valid
// Check: Email address is verified (sandbox mode)
// Check: From address matches verified domain
// Solution: Always use catch block and log error
```

### Twilio SMS Delivery Fails

```typescript
// Check: Phone number includes country code (+62)
// Check: Twilio number is verified
// Check: SMS provider not blacklisted in region
// Solution: Use delivery status callbacks
```

### AWS S3 Upload Hangs

```typescript
// Check: IAM credentials have s3:PutObject permission
// Check: Bucket CORS configuration allows uploads
// Solution: Use multipart upload for large files
```

---

## 🚀 Performance Optimization

### Caching Responses

```typescript
// Cache map results
const geocodeCache = new Map();

export async function getCachedCoordinates(address: string) {
  if (geocodeCache.has(address)) {
    return geocodeCache.get(address);
  }

  const coords = await getCoordinatesFromAddress(address);
  geocodeCache.set(address, coords);
  return coords;
}
```

### Async Processing

```typescript
// Queue email sends for async processing
import Bull from "bull";

const emailQueue = new Bull("email");

emailQueue.process(async (job) => {
  await sendEmail(job.data);
});

// Add to queue
emailQueue.add(emailData, { delay: 5000 });
```

---

## 📚 Related Documentation

- [PAYMENT_INTEGRATION.md](PAYMENT_INTEGRATION.md)
- [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md)
- [SECURITY_GUIDELINES.md](../SECURITY/SECURITY_GUIDELINES.md)

---

**Integrate smartly, scale easily! 🔗**
