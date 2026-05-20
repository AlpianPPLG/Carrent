# User Flow & Journey - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026
**Status**: Planning

---

## 👤 User Personas & Flows

### 1. Customer Journey - Booking a Vehicle

```
Start
  │
  ▼
┌─────────────────────────────┐
│ 1. Browse Homepage          │
│ - See featured vehicles     │
│ - Read testimonials         │
│ - Search for vehicle        │
└─────────────┬───────────────┘
              │
              ▼
┌─────────────────────────────┐
│ 2. Search Vehicles          │
│ - Select dates              │
│ - Choose location           │
│ - Filter by type/price      │
└─────────────┬───────────────┘
              │
              ▼
┌─────────────────────────────┐
│ 3. View Search Results      │
│ - See available vehicles    │
│ - Compare prices            │
│ - Read reviews              │
└─────────────┬───────────────┘
              │
              ▼
         ┌────┴────┐
         │          │
      Found      Not Found
         │          │
         ▼          ▼
    ┌────────┐   ┌─────────┐
    │ Click  │   │ Refine  │
    │ Vehicle│   │ Search  │
    └───┬────┘   └────┬────┘
        │             │
        └──────┬──────┘
               │
               ▼
┌─────────────────────────────┐
│ 4. View Vehicle Detail      │
│ - Photos                    │
│ - Specifications            │
│ - Reviews & ratings         │
│ - Price breakdown           │
│ - Pickup locations          │
└─────────────┬───────────────┘
              │
              ▼
        ┌─────┴─────┐
        │            │
     Interested  Not Interested
        │            │
        ▼            ▼
    ┌──────┐    ┌───────────┐
    │ Book │    │ Back to   │
    │ Now  │    │ Results   │
    └───┬──┘    └─────┬─────┘
        │             │
        └──────┬──────┘
               │
               ▼
┌─────────────────────────────┐
│ 5. Check Login              │
└─────────────┬───────────────┘
              │
        ┌─────┴──────┐
        │            │
    Logged In   Not Logged
        │            │
        ▼            ▼
    Continue   ┌─────────────┐
               │ 1. Login or │
               │ 2. Register │
               └──────┬──────┘
                      │
                      ▼
                  Continue
        │                    │
        └────────┬───────────┘
                 │
                 ▼
┌─────────────────────────────────┐
│ 6. Booking Confirmation         │
│ - Verify booking dates          │
│ - Select additional options     │
│ - Accept terms & conditions     │
│ - Proceed to payment            │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│ 7. Payment                      │
│ - Choose payment method         │
│ - Enter payment details         │
│ - Process payment               │
└─────────────┬───────────────────┘
              │
         ┌────┴──────┐
         │            │
      Success      Failed
         │            │
         ▼            ▼
    ┌─────────┐   ┌──────────┐
    │ Payment │   │ Retry or │
    │ Success │   │ Cancel   │
    └────┬────┘   └────┬─────┘
         │             │
         └──────┬──────┘
                │
                ▼
┌─────────────────────────────────┐
│ 8. Confirmation Page            │
│ - Booking reference #           │
│ - Vehicle details               │
│ - Pickup instructions           │
│ - Owner contact info            │
│ - Print/Download option         │
└─────────────┬───────────────────┘
              │
              ▼
        ┌─────────────────┐
        │ Email Sent to   │
        │ Customer with   │
        │ Confirmation    │
        └────────┬────────┘
                 │
                 ▼
              End
```

---

### 2. Fleet Owner Journey - Listing Vehicle

```
Start: Owner Dashboard
  │
  ▼
┌──────────────────────────────┐
│ 1. Add New Vehicle           │
│ - Click "Add Vehicle" button │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│ 2. Fill Vehicle Details      │
│ - Name                       │
│ - Type (Sedan, SUV, etc)    │
│ - Capacity                   │
│ - License plate              │
│ - Year                       │
│ - Color                      │
│ - Features (AC, GPS, etc)   │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│ 3. Set Pricing               │
│ - Price per day              │
│ - Price per week (optional)  │
│ - Price per month (optional) │
│ - Discounts (optional)       │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│ 4. Upload Photos             │
│ - Upload 5-10 photos         │
│ - Set cover photo            │
│ - Arrange order              │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│ 5. Add Description           │
│ - Vehicle condition          │
│ - Special features           │
│ - House rules                │
│ - Contact preferences        │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│ 6. Set Availability          │
│ - Calendar view              │
│ - Mark blocked dates         │
│ - Set auto-accept policy     │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│ 7. Review & Submit           │
│ - Preview listing            │
│ - Confirm all details        │
│ - Accept platform terms      │
└──────────────┬───────────────┘
               │
               ▼
        ┌──────┴───────┐
        │              │
     Submit        Cancel
        │              │
        ▼              ▼
    ┌────────┐    ┌─────────┐
    │ Vehicle│    │ Discard │
    │ Listed │    │ Changes │
    └────┬───┘    └────┬────┘
         │             │
         └─────┬───────┘
               │
               ▼
         ┌──────────────┐
         │ Back to      │
         │ Dashboard    │
         │ or Edit      │
         │ Listing      │
         └──────────────┘
```

---

### 3. Admin Journey - Moderating Disputes

```
Start: Admin Dashboard
  │
  ▼
┌─────────────────────────────────┐
│ 1. View Open Disputes           │
│ - New disputes queue            │
│ - Pending resolution            │
│ - Escalated cases               │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│ 2. Select Dispute               │
│ - Click dispute to view details │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│ 3. Review Evidence              │
│ - Customer claim               │
│ - Owner response               │
│ - Photos/documents             │
│ - Chat history                 │
│ - Booking details              │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│ 4. Make Decision                │
│ - Award to customer             │
│ - Award to owner                │
│ - Partial refund                │
│ - Request more info             │
└──────────────┬──────────────────┘
               │
         ┌─────┴──────┐
         │            │
      Decided   Need More Info
         │            │
         ▼            ▼
    ┌────────┐   ┌──────────┐
    │ Write  │   │ Request  │
    │ Decision│   │ Evidence │
    └────┬───┘   └────┬─────┘
         │            │
         └──────┬─────┘
                │
                ▼
┌─────────────────────────────────┐
│ 5. Notify Users                 │
│ - Send decision email           │
│ - Process refund/payment        │
│ - Close case                    │
└─────────────┬──────────────────┘
               │
               ▼
        ┌───────────────┐
        │ Back to       │
        │ Dashboard     │
        │ Next Dispute  │
        └───────────────┘
```

---

## 📱 Mobile & Responsive Flows

### Mobile Search Flow

```
Home
  ▼
[Search Bar] ← Fixed at top
┌────────────────────┐
│ Start Date ▼       │
├────────────────────┤
│ End Date ▼         │
├────────────────────┤
│ Location ▼         │
├────────────────────┤
│ [Search] Button    │
└────────────────────┘
  ▼
Results (Stacked)
┌────────────────────┐
│ Vehicle Card 1     │
│ [Photo]            │
│ Name, Type, Price  │
│ [View Details]     │
└────────────────────┘
┌────────────────────┐
│ Vehicle Card 2     │
└────────────────────┘
```

---

## 🔄 State Transitions

### Booking Status Flow

```
PENDING_PAYMENT
    │
    ├─ Payment Success → CONFIRMED
    │
    └─ Payment Failed → PENDING_PAYMENT (retry)

CONFIRMED
    │
    ├─ Customer Cancels → CANCELLED (refund issued)
    │
    └─ Pickup Time Reached → ACTIVE

ACTIVE
    │
    └─ Dropoff Time Reached → COMPLETED

CANCELLED
    │
    └─ [Terminal State]

COMPLETED
    │
    ├─ Damage Reported → DISPUTE
    │
    └─ [Terminal State]

DISPUTE
    │
    ├─ Resolved for Customer → REFUND
    │
    └─ Resolved for Owner → COMPLETED
```

---

## 💬 Key Decision Points

### For Customers:

1. **Browse vs Search**: Browse homepage or search directly
2. **Book Now vs Later**: Immediate booking or add to wishlist (future)
3. **Payment Method**: Credit card, transfer, e-wallet
4. **With Driver or Self-drive**: Self-drive or hire driver (future)

### For Owners:

1. **Auto-accept or Manual**: Auto-accept bookings or approve each one
2. **Driver Available or Not**: Provide driver or not
3. **Insurance Add-on**: Offer insurance or not
4. **Pricing Strategy**: Fixed price or dynamic pricing

### For Admins:

1. **Approve or Reject**: User documents/listings
2. **Resolve or Escalate**: Resolve disputes or escalate to manager
3. **Reward or Penalize**: Reward good behavior or penalize violations

---

## 📊 Conversion Funnel

```
Homepage: 100,000 visitors
    │
    ▼ 40% view search
Search Results: 40,000
    │
    ▼ 25% view vehicle details
Vehicle Details: 10,000
    │
    ▼ 30% start booking
Booking Page: 3,000
    │
    ▼ 80% complete booking
Complete Booking: 2,400
    │
    ▼ 85% complete payment
Payment Success: 2,040

Conversion Rate: 2.04% (2,040 / 100,000)
```

### Optimization Goals:

- ✅ Increase search CTR from 40% to 50%
- ✅ Increase booking conversion from 30% to 40%
- ✅ Increase payment completion from 85% to 92%
- ✅ Target: 3% overall conversion

---

## 📚 Related Documentation

- [PRD.md](../../PRD.md) - Product requirements
- [USER_PERSONA.md](../../USER_PERSONA.md) - User types
- [PAIN_POINTS.md](../../PAIN_POINTS.md) - Problems solved

---

**Next**: Read [PAIN_POINTS.md](../../PAIN_POINTS.md) for detailed problem analysis.
