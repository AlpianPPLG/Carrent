# Glossary - CARRENT

**Version**: 1.0
**Date**: 28 Apr 2026

---

## 📚 Technical Terms

### API

**Application Programming Interface**  
Set of rules for communication between software. CARRENT uses REST API with JSON.

### Authentication

**Verification of user identity**  
Process of confirming "who you are" (login with email/password).  
See: AUTHENTICATION.md

### Authorization

**Verification of permissions**  
Process of determining "what you can do" (role-based access control).  
See: AUTHORIZATION.md

### CORS

**Cross-Origin Resource Sharing**  
Allows requests from different domains.

### CRUD

**Create, Read, Update, Delete**  
Basic operations on data.

### DAO / Repository Pattern

**Data Access Object**  
Layer that abstracts database queries.

### Database Migration

**Version control for database schema**  
Using Prisma for managing schema changes.

### DTI

**Data Transfer Object**  
Object used for transferring data between processes.

### EJB

**Not used in CARRENT** (enterprise Java beans - old tech)

### Entity

**Data object in database**  
Example: Vehicle, User, Booking

### ER Diagram

**Entity-Relationship Diagram**  
Visual representation of database schema.

### JWT

**JSON Web Token**  
Stateless authentication token.  
Format: `header.payload.signature`

### Middleware

**Code that runs before main handler**  
Used for auth checks, logging, etc.

### ORM

**Object-Relational Mapping**  
(Prisma in CARRENT)  
Converts database rows to objects.

### REST

**Representational State Transfer**  
API architecture style using HTTP methods (GET, POST, PUT, DELETE).

### Role

**User type with specific permissions**  
CARRENT has: CUSTOMER, OWNER, ADMIN

### Schema

**Database table structure definition**  
Defined in `prisma/schema.prisma`

### Soft Delete

**Marking record as deleted without removing from database**  
Uses `deletedAt` timestamp field.

### UUID

**Universally Unique Identifier**  
Unique ID format (e.g., `123e4567-e89b-12d3-a456-426614174000`)

---

## 🌐 Business Terms

### Booking

**Rental reservation from customer to owner**  
State: PENDING_PAYMENT → CONFIRMED → ACTIVE → COMPLETED

### Fleet Owner

**User who owns/manages vehicles**  
Earns money from bookings.

### Marketplace

**Platform connecting buyers & sellers**  
CARRENT connects customers & fleet owners.

### SLA

**Service Level Agreement**  
Commitment to response times/uptime.

### Monetization

**Ways to make money**  
For CARRENT: Booking commission, premium features

---

## 🏗️ Architecture Terms

### 4-Layer Architecture

```
API Routes Layer
    ↓
Service Layer (business logic)
    ↓
Repository Layer (data access)
    ↓
Database Layer
```

### Caching

**Storing frequently accessed data in memory**  
Improves performance.

### CDN

**Content Delivery Network**  
Serves static files from nearest server.

### Connection Pool

**Reusable database connections**  
Improves performance & security.

### Indexing

**Creating fast lookup paths in database**  
Speeds up queries.

### N+1 Query Problem

**Making many queries instead of one**  
Performance issue to avoid.

### Pagination

**Returning data in chunks**  
Instead of all at once.

### Rate Limiting

**Restricting API calls per time period**  
Prevents abuse.

---

## 🧪 Testing Terms

### E2E Testing

**End-to-End Testing**  
Full user flow from UI to database.

### Integration Testing

**Testing multiple components together**  
Database + API integration.

### Mocking

**Simulating external services**  
For testing without real dependencies.

### Snapshot Test

**Comparing rendered output with saved reference**  
Detects unexpected UI changes.

### Unit Testing

**Testing single function/component in isolation**  
Fastest tests.

---

## 🔐 Security Terms

### CSRF

**Cross-Site Request Forgery**  
Attack using forged requests.  
Prevention: CSRF tokens, SameSite cookies

### HTTP-Only Cookie

**Cookie not accessible to JavaScript**  
More secure for auth tokens.

### Injection Attack

**Inserting malicious code into input**  
SQL injection, XSS, etc.

### OWASP

**Open Web Application Security Project**  
Security guidelines & best practices.

### Rate Limiting

**Restricting requests per user/IP**  
Prevents brute force attacks.

### Salting

**Adding random data before hashing**  
Makes passwords harder to crack.

### SQL Injection

**Inserting SQL code into input fields**  
Example: `'; DROP TABLE users;--`  
Prevention: Use Prisma ORM

### XSS

**Cross-Site Scripting**  
Injecting JavaScript into page.  
Prevention: React escaping, CSP headers

---

## 📊 Metric Terms

### CLS

**Cumulative Layout Shift**  
Measure of visual stability.  
Lower is better.

### FCP

**First Contentful Paint**  
Time when first content appears.

### LCP

**Largest Contentful Paint**  
Time when largest element appears.

### TTI

**Time To Interactive**  
Time when page is interactive.

### TTFB

**Time To First Byte**  
Server response time.

---

## 🔄 Workflow Terms

### Branch

**Separate version of code for feature work**  
Git concept.

### Commit

**Save changes to git history**  
Should have descriptive message.

### Merge

**Combining two branches**  
Can have conflicts.

### PR / Pull Request

**Proposal to merge code changes**  
Reviewed before merging.

### Rebase

**Replaying commits on another branch**  
Clean history.

---

## 💾 Database Terms

### Cardinality

**Relationship between tables**  
1:1 (one-to-one)  
1:N (one-to-many)  
N:N (many-to-many)

### ACID

**Database transaction properties**

- Atomicity
- Consistency
- Isolation
- Durability

### Foreign Key

**Reference to another table**  
Maintains data integrity.

### Primary Key

**Unique identifier for row**  
Every table should have one.

### Relational Database

**Database with tables & relationships**  
MySQL, PostgreSQL, etc.

### Normalization

**Organizing data to reduce redundancy**  
Normal forms: 1NF, 2NF, 3NF

---

## 📱 Frontend Terms

### Component

**Reusable UI piece**  
Built with React.

### Hook

**React function for state/lifecycle**  
Examples: useState, useEffect, useContext

### Props

**Component input parameters**  
Immutable.

### State

**Component data that can change**  
Triggers re-render when updated.

### Virtual DOM

**JavaScript representation of DOM**  
React optimization technique.

---

## 🔗 Related Documentation

For more details on any term, see:

- [ARCHITECTURE.md](../ARCHITECTURE.md) - System design terms
- [API_SPECIFICATION.md](../BACKEND/API_SPECIFICATION.md) - API terms
- [SECURITY_GUIDELINES.md](../SECURITY/SECURITY_GUIDELINES.md) - Security terms

---

**Clear terminology = Better communication! 📚**
