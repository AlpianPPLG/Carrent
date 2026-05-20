# Feature 5: Admin Management & Analytics

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📋 Overview

**Feature**: Admin Dashboard & Analytics  
**Priority**: P1 (High)  
**Phase**: 1 (MVP)  
**Time Estimate**: 1.5 weeks

### Description

Admin panel for system management, user oversight, analytics, and reporting. Includes dashboard, user management, vehicle moderation, booking overview, and revenue tracking.

---

## 🎯 User Stories

### Story 5.1: View System Dashboard

**As an** Admin  
**I want to** see overall system metrics  
**So that** I understand business performance

**Acceptance Criteria**:

- [ ] See total users count
- [ ] See total bookings
- [ ] See revenue this month
- [ ] See active users (last 7 days)
- [ ] See performance metrics
- [ ] See recent transactions

### Story 5.2: Manage Users

**As an** Admin  
**I want to** manage user accounts  
**So that** I can handle support & moderation

**Acceptance Criteria**:

- [ ] View all users with filters
- [ ] Search user by name/email
- [ ] View user details
- [ ] Suspend/activate accounts
- [ ] Reset password
- [ ] Send messages
- [ ] View user activity

### Story 5.3: Manage Vehicles

**As an** Admin  
**I want to** review & approve vehicles  
**So that** I maintain quality standards

**Acceptance Criteria**:

- [ ] View all vehicles
- [ ] See pending vehicles
- [ ] Approve/reject vehicles
- [ ] Add notes/feedback
- [ ] Flag suspicious listings
- [ ] Monitor vehicle status

### Story 5.4: View Analytics & Reports

**As an** Admin  
**I want to** see detailed analytics  
**So that** I can make data-driven decisions

**Acceptance Criteria**:

- [ ] Revenue breakdown (daily/weekly/monthly)
- [ ] Booking trends
- [ ] User growth metrics
- [ ] Payment success rate
- [ ] Popular vehicles
- [ ] Top owners/customers
- [ ] Export reports

---

## 🗄️ Database Schema

```sql
CREATE TABLE admin_logs (
  id VARCHAR(36) PRIMARY KEY,
  adminId VARCHAR(36) NOT NULL,
  action VARCHAR(100) NOT NULL, -- 'SUSPEND_USER', 'APPROVE_VEHICLE', etc
  targetType VARCHAR(50), -- 'user', 'vehicle', 'booking'
  targetId VARCHAR(36),
  details JSON,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (adminId) REFERENCES users(id),
  INDEX idx_timestamp (timestamp),
  INDEX idx_action (action)
);

CREATE TABLE vehicle_verification (
  id VARCHAR(36) PRIMARY KEY,
  vehicleId VARCHAR(36) NOT NULL UNIQUE,
  ownerId VARCHAR(36) NOT NULL,
  status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
  verifiedBy VARCHAR(36), -- admin who verified
  approvedAt DATETIME NULL,
  rejectionReason TEXT,
  submittedAt DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (vehicleId) REFERENCES vehicles(id),
  FOREIGN KEY (ownerId) REFERENCES users(id),
  FOREIGN KEY (verifiedBy) REFERENCES users(id),
  INDEX idx_status (status)
);

CREATE TABLE reports (
  id VARCHAR(36) PRIMARY KEY,
  reportedBy VARCHAR(36) NOT NULL, -- reporter
  type ENUM('VEHICLE', 'USER', 'BOOKING', 'REVIEW') NOT NULL,
  targetId VARCHAR(36) NOT NULL,
  reason TEXT NOT NULL,
  details TEXT,
  status ENUM('NEW', 'INVESTIGATING', 'RESOLVED', 'DISMISSED') DEFAULT 'NEW',
  handledBy VARCHAR(36), -- admin
  handledAt DATETIME NULL,
  resolution TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (reportedBy) REFERENCES users(id),
  FOREIGN KEY (handledBy) REFERENCES users(id),
  INDEX idx_status (status),
  INDEX idx_createdAt (createdAt)
);

CREATE TABLE analytics_snapshots (
  id VARCHAR(36) PRIMARY KEY,
  date DATE NOT NULL,
  totalUsers INT DEFAULT 0,
  activeUsers INT DEFAULT 0, -- last 7 days
  totalVehicles INT DEFAULT 0,
  totalBookings INT DEFAULT 0,
  completedBookings INT DEFAULT 0,
  totalRevenue INT DEFAULT 0,
  avgBookingValue INT DEFAULT 0,
  paymentSuccessRate DECIMAL(5,2) DEFAULT 100.00,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,

  UNIQUE KEY unique_date (date)
);
```

---

## 🔌 Admin API Endpoints

### Dashboard Metrics

```
GET /api/admin/dashboard

Response:
{
  stats: {
    totalUsers: 1234,
    activeUsers: 432,
    totalBookings: 5678,
    completedBookings: 4321,
    totalRevenue: 123456789,
    avgBookingValue: 21702
  },
  recentTransactions: [
    { id: "t-1", amount: 500000, status: "SUCCESS", date: "..." }
  ],
  topVehicles: [
    { vehicleId: "v-1", bookings: 25, revenue: 12500000 }
  ],
  topOwners: [
    { ownerId: "o-1", name: "PT Rentcar", revenue: 50000000 }
  ]
}
```

### Manage Users

```
GET /api/admin/users?page=1&limit=20&search=john&role=CUSTOMER

Response:
{
  users: [
    {
      id: "u-1",
      email: "john@email.com",
      name: "John Doe",
      role: "CUSTOMER",
      status: "ACTIVE",
      createdAt: "...",
      lastLogin: "..."
    }
  ],
  total: 234,
  page: 1
}
```

### Suspend User

```
PUT /api/admin/users/:userId/suspend
Auth: Bearer {admin-token}

Request:
{
  reason: "Violation of terms of service",
  duration: 30 // days, null for permanent
}

Response: { suspended: true, expiresAt: "..." }
```

### Verify Vehicle

```
PUT /api/admin/vehicles/:vehicleId/verify
Auth: Bearer {admin-token}

Request:
{
  status: "APPROVED",
  notes: "Vehicle documentation verified"
}

Response: { verified: true, status: "APPROVED" }
```

### Get Analytics

```
GET /api/admin/analytics?startDate=2024-01-01&endDate=2024-01-31&interval=daily

Response:
{
  data: [
    {
      date: "2024-01-01",
      bookings: 45,
      revenue: 9000000,
      users: 5,
      paymentSuccessRate: 98.5
    }
  ]
}
```

---

## 🎨 Admin Dashboard Components

### Dashboard Layout

```typescript
export function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats>();

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* Metric Cards */}
      <MetricCard title="Total Users" value={stats?.totalUsers} />
      <MetricCard title="Active Users" value={stats?.activeUsers} />
      <MetricCard title="Total Bookings" value={stats?.totalBookings} />
      <MetricCard title="Revenue" value={formatCurrency(stats?.totalRevenue)} />

      {/* Charts */}
      <ChartSection data={analyticsData} />

      {/* Recent Transactions */}
      <RecentTransactionsTable />

      {/* Quick Actions */}
      <QuickActions />
    </div>
  );
}
```

### User Management Table

```typescript
export function UserManagementTable() {
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState({ role: 'ALL', status: 'ACTIVE' });

  return (
    <div>
      <div className="filters">
        <Input placeholder="Search user..." />
        <Select value={filter.role} onChange={(role) => setFilter({...filter, role})}>
          <option>All Roles</option>
          <option>CUSTOMER</option>
          <option>OWNER</option>
        </Select>
      </div>

      <table className="w-full">
        <thead>
          <tr>
            <th>Email</th>
            <th>Name</th>
            <th>Role</th>
            <th>Status</th>
            <th>Joined</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id}>
              <td>{user.email}</td>
              <td>{user.name}</td>
              <td>{user.role}</td>
              <td><Badge>{user.status}</Badge></td>
              <td>{formatDate(user.createdAt)}</td>
              <td>
                <Button size="sm" onClick={() => handleSuspend(user.id)}>
                  Suspend
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### Analytics Chart

```typescript
export function AnalyticsChart({ data }: { data: AnalyticsData[] }) {
  return (
    <LineChart width={800} height={300} data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="date" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Line type="monotone" dataKey="bookings" stroke="#0066FF" />
      <Line type="monotone" dataKey="revenue" stroke="#10B981" />
    </LineChart>
  );
}
```

---

## 📊 Key Metrics Tracked

### User Metrics

```
- Total users
- Active users (last 7/30 days)
- New users (today/this week/this month)
- User growth rate
- Churn rate
- Users by role
```

### Business Metrics

```
- Total bookings
- Completed bookings
- Booking success rate
- Average booking value
- Revenue (total/daily/weekly/monthly)
- Revenue per owner
- Revenue per vehicle
```

### Platform Metrics

```
- Payment success rate
- Average response time
- System uptime
- Error rate
- Active vehicles
- Vehicle approval rate
```

---

## 🔍 Reporting Features

### Report Types

```
- Suspicious user activity
- Vehicle listing issues
- Payment fraud
- Inappropriate reviews
- Policy violations
```

### Report Management

```
1. Report submitted by user
2. Admin reviews report
3. Admin investigates
4. Admin takes action (warn, suspend, remove)
5. Reporter notified of resolution
```

---

## 🚨 Moderation Rules

### Auto-Flagging

```typescript
// Flag listings with:
- Prices too high/low
- Duplicate vehicles
- Missing documentation
- Inappropriate images
- Multiple complaints

// Flag users with:
- Multiple payment failures
- Multiple cancellations
- Low ratings
- Multiple complaints
```

---

## 📋 Compliance & Audit

### Admin Actions Logged

```
- User suspension
- Vehicle approval/rejection
- Report resolution
- Payment corrections
- Data access
```

### Audit Trail

```
Every admin action recorded:
- Who: Admin user ID
- What: Action taken
- When: Timestamp
- Where: Resource ID
- Why: Reason/notes
```

---

## 🧪 Test Cases

### Unit Tests

```typescript
describe("Admin Service", () => {
  it("should suspend user", async () => {
    await suspendUser(userId, { reason: "..." });
    const user = await getUser(userId);
    expect(user.status).toBe("SUSPENDED");
  });

  it("should approve vehicle", async () => {
    await approveVehicle(vehicleId);
    const vehicle = await getVehicle(vehicleId);
    expect(vehicle.status).toBe("APPROVED");
  });
});
```

---

## 📊 Success Metrics

| Metric                 | Target      |
| ---------------------- | ----------- |
| Report Resolution Time | < 24 hours  |
| Vehicle Approval Time  | < 4 hours   |
| Dashboard Load Time    | < 2 seconds |
| Data Accuracy          | 99.9%       |

---

## 🚀 Implementation Roadmap

**Week 1**:

- [ ] Database schema & API endpoints
- [ ] Basic dashboard metrics
- [ ] User management endpoints

**Week 2**:

- [ ] Dashboard UI components
- [ ] Analytics & charting
- [ ] Reporting system
- [ ] Testing & QA

---

**Keep the platform running smoothly! ⚙️**
