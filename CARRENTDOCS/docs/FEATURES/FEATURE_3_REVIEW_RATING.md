# Feature 3: Review & Rating System

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📋 Overview

**Feature**: Review & Rating System  
**Priority**: P1 (High)  
**Phase**: 1 (MVP)  
**Time Estimate**: 1 week

### Description

Customers can rate and review vehicles/owners after completed rentals. Fleet owners can respond to reviews. Ratings display on vehicle listings.

---

## 🎯 User Stories

### Story 3.1: Leave Review & Rating

**As a** Customer  
**I want to** rate and review a rental  
**So that** others know about my experience

**Acceptance Criteria**:

- [ ] Can only review completed bookings
- [ ] Enter rating (1-5 stars)
- [ ] Write review text
- [ ] Upload photos (optional)
- [ ] Submit review
- [ ] Get confirmation

**API Endpoint**: `POST /api/reviews`

### Story 3.2: View Reviews

**As a** Customer/Owner  
**I want to** see reviews on listings  
**So that** I can understand quality

**Acceptance Criteria**:

- [ ] See average rating
- [ ] See recent reviews
- [ ] See helpful count
- [ ] Filter by rating
- [ ] See reviewer name

**API Endpoint**: `GET /api/vehicles/:vehicleId/reviews`

### Story 3.3: Owner Responds to Review

**As an** Owner  
**I want to** respond to reviews  
**So that** I can address concerns

**Acceptance Criteria**:

- [ ] Write response text
- [ ] Submit response
- [ ] Customer notified
- [ ] Response visible on review

**API Endpoint**: `POST /api/reviews/:reviewId/response`

---

## 🗄️ Database Schema

```sql
CREATE TABLE reviews (
  id VARCHAR(36) PRIMARY KEY,
  bookingId VARCHAR(36) NOT NULL UNIQUE,
  vehicleId VARCHAR(36) NOT NULL,
  revieweeId VARCHAR(36) NOT NULL, -- vehicle owner
  reviewerId VARCHAR(36) NOT NULL, -- customer
  rating INT NOT NULL CHECK(rating >= 1 AND rating <= 5),
  title VARCHAR(100),
  comment TEXT,
  photos JSON, -- array of image URLs
  helpful INT DEFAULT 0,
  verified BOOLEAN DEFAULT TRUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME ON UPDATE CURRENT_TIMESTAMP,
  deletedAt DATETIME NULL,

  FOREIGN KEY (bookingId) REFERENCES bookings(id),
  FOREIGN KEY (vehicleId) REFERENCES vehicles(id),
  FOREIGN KEY (revieweeId) REFERENCES users(id),
  FOREIGN KEY (reviewerId) REFERENCES users(id),
  INDEX idx_vehicleId (vehicleId),
  INDEX idx_rating (rating),
  INDEX idx_verified (verified),
  INDEX idx_createdAt (createdAt)
);

CREATE TABLE review_responses (
  id VARCHAR(36) PRIMARY KEY,
  reviewId VARCHAR(36) NOT NULL UNIQUE,
  responderId VARCHAR(36) NOT NULL, -- owner
  response TEXT NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (reviewId) REFERENCES reviews(id) ON DELETE CASCADE,
  FOREIGN KEY (responderId) REFERENCES users(id)
);

CREATE TABLE review_helpful (
  id VARCHAR(36) PRIMARY KEY,
  reviewId VARCHAR(36) NOT NULL,
  userId VARCHAR(36) NOT NULL,
  type ENUM('HELPFUL', 'NOT_HELPFUL'),

  FOREIGN KEY (reviewId) REFERENCES reviews(id) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id),
  UNIQUE KEY unique_helpful (reviewId, userId)
);
```

---

## 🔌 API Endpoints

### Submit Review

```
POST /api/reviews
Auth: Bearer {token}

Request:
{
  bookingId: "b-1",
  rating: 5,
  title: "Mobil bagus dan nyaman!",
  comment: "Pemilik sangat responsif...",
  photos: ["url1", "url2"]
}

Response:
{
  id: "r-1",
  createdAt: "2024-02-15T10:00:00Z"
}
```

### Get Vehicle Reviews

```
GET /api/vehicles/:vehicleId/reviews?page=1&limit=10&sortBy=recent

Response:
{
  averageRating: 4.5,
  totalReviews: 120,
  ratingDistribution: {
    5: 80,
    4: 25,
    3: 10,
    2: 3,
    1: 2
  },
  reviews: [
    {
      id: "r-1",
      rating: 5,
      title: "Mobil bagus",
      comment: "...",
      reviewer: { id: "c-1", name: "John Doe" },
      photos: ["url1"],
      helpful: 12,
      response: {
        text: "Terima kasih!",
        respondedAt: "2024-02-16T10:00:00Z"
      },
      createdAt: "2024-02-15T10:00:00Z"
    }
  ]
}
```

### Post Response to Review

```
POST /api/reviews/:reviewId/response
Auth: Bearer {token}

Request:
{
  response: "Terima kasih atas feedback positifnya!"
}

Response:
{
  id: "rr-1",
  reviewId: "r-1",
  response: "Terima kasih..."
}
```

### Mark Review Helpful

```
POST /api/reviews/:reviewId/helpful
Auth: Bearer {token}

Request: { helpful: true }
Response: { helpful: 13 }
```

### Report Review

```
POST /api/reviews/:reviewId/report
Auth: Bearer {token}

Request:
{
  reason: "OFFENSIVE",
  details: "Contains inappropriate language"
}

Response: { reported: true }
```

---

## 🎨 Frontend Components

### ReviewForm

```typescript
export function ReviewForm({ booking }: { booking: Booking }) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);

  return (
    <form>
      <h3>Rate Your Experience</h3>

      {/* Star Rating */}
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            onClick={() => setRating(star)}
            className={star <= rating ? 'active' : ''}
          >
            ⭐
          </button>
        ))}
      </div>

      <Input
        label="Review Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g., Great service and friendly driver"
      />

      <Textarea
        label="Your Review"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience..."
        rows={5}
      />

      <ImageUpload
        label="Add Photos (Optional)"
        multiple
        onChange={setPhotos}
      />

      <Button type="submit">Submit Review</Button>
    </form>
  );
}
```

### ReviewCard

```typescript
export function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="review-card">
      <div className="header">
        <div>
          <h4>{review.reviewer.name}</h4>
          <p className="date">{formatDate(review.createdAt)}</p>
        </div>
        <div className="rating">{'⭐'.repeat(review.rating)}</div>
      </div>

      {review.verified && <Badge>Verified Purchase</Badge>}

      <h5>{review.title}</h5>
      <p>{review.comment}</p>

      {review.photos && review.photos.length > 0 && (
        <div className="photos">
          {review.photos.map(photo => (
            <img key={photo} src={photo} alt="Review" />
          ))}
        </div>
      )}

      {review.response && (
        <div className="response">
          <h6>Response from owner</h6>
          <p>{review.response.text}</p>
          <p className="date">{formatDate(review.response.createdAt)}</p>
        </div>
      )}

      <div className="actions">
        <button>👍 Helpful ({review.helpful})</button>
        <button>Report</button>
      </div>
    </div>
  );
}
```

### RatingSummary

```typescript
export function RatingSummary({ stats }: { stats: RatingStats }) {
  return (
    <div className="rating-summary">
      <div className="average">
        <h2>{stats.averageRating.toFixed(1)}</h2>
        <div className="stars">{'⭐'.repeat(Math.round(stats.averageRating))}</div>
        <p>{stats.totalReviews} reviews</p>
      </div>

      <div className="distribution">
        {[5, 4, 3, 2, 1].map(rating => (
          <div key={rating} className="bar">
            <span>{rating}★</span>
            <div className="progress">
              <div
                className="filled"
                style={{
                  width: `${(stats.distribution[rating] / stats.totalReviews) * 100}%`
                }}
              />
            </div>
            <span>{stats.distribution[rating]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## 📋 Validation Rules

```typescript
// Review validation
{
  rating: z.number().min(1).max(5),
  title: z.string().min(5).max(100),
  comment: z.string().min(10).max(500),
  photos: z.array(z.string()).max(5)
}

// Rules
- Can only review once per booking
- Can only review completed bookings
- Must wait 24 hours after booking completion
- Cannot review own vehicle
- Rating is required
- Comment must be at least 10 characters
```

---

## 🎯 Business Logic

### Calculate Vehicle Rating

```typescript
function calculateVehicleRating(reviews: Review[]) {
  if (reviews.length === 0) return 0;

  const verifiedReviews = reviews.filter((r) => r.verified);
  if (verifiedReviews.length === 0) return 0;

  const sum = verifiedReviews.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / verifiedReviews.length) * 10) / 10;
}
```

### Review Moderation

```typescript
async function checkReviewForModeration(review: Review) {
  // Check for spam/inappropriate content
  // Flag if needed
  // Send to moderation queue
}
```

---

## 🧪 Test Cases

### Unit Tests

```typescript
describe("Review Service", () => {
  it("should calculate average rating correctly", () => {
    const reviews = [{ rating: 5 }, { rating: 4 }, { rating: 5 }];
    expect(calculateRating(reviews)).toBe(4.7);
  });

  it("should prevent duplicate reviews", async () => {
    await createReview(bookingId, data);
    expect(() => createReview(bookingId, data)).toThrow();
  });
});
```

---

## 📊 Success Metrics

| Metric                      | Target |
| --------------------------- | ------ |
| Review Submission Rate      | > 40%  |
| Response Rate (from owners) | > 80%  |
| Average Rating              | > 4.0  |
| Review Quality Score        | > 85%  |

---

## 🚀 Implementation Roadmap

**Week 1**:

- [ ] Backend: Database & API endpoints
- [ ] Backend: Review validation & moderation
- [ ] Frontend: Review form & display

---

**Build trust through reviews! ⭐**
