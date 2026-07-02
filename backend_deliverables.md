# Backend Final Deliverables

> **Project**: Inventory Management System — SQA Course Final Project
> **Stack**: Node.js · Express 4 · PostgreSQL · JWT · bcrypt
> **Status**: ✅ Complete and Frozen

---

## Deliverable 1 — Backend Architecture Summary

### 1.1 Project Structure

```
final_project/
├── server.js                    ← Entry point (dotenv → validateEnv → DB → listen)
├── app.js                       ← Express config (middleware pipeline)
├── package.json
├── .env / .env.example
├── schema.sql                   ← PostgreSQL DDL + seed data
└── src/
    ├── config/
    │   ├── database.js          ← pg Pool + query() helper
    │   └── environment.js       ← Env loader + validateEnv()
    ├── constants/
    │   └── index.js             ← HTTP_STATUS, MESSAGES, PG_ERROR_CODES
    ├── errors/
    │   └── AppError.js          ← Custom error class (statusCode + message)
    ├── middlewares/
    │   ├── authMiddleware.js    ← JWT Bearer verification → req.user
    │   ├── validateRequest.js   ← express-validator result → grouped errors
    │   ├── errorHandler.js      ← Global catch-all (AppError, PG, JWT, JSON)
    │   └── notFoundHandler.js   ← 404 for unmatched routes
    ├── utils/
    │   ├── jwt.js               ← generateAccessToken / verifyAccessToken
    │   ├── password.js          ← hashPassword / comparePassword (bcrypt)
    │   └── responseHelper.js    ← sendSuccess / sendError
    ├── repositories/
    │   ├── authRepository.js    ← users table (3 methods)
    │   ├── categoryRepository.js ← categories table (9 methods)
    │   └── productRepository.js ← products table (10 methods)
    ├── services/
    │   ├── authService.js       ← Auth business logic (4 methods)
    │   ├── categoryService.js   ← Category business logic (5 methods)
    │   └── productService.js    ← Product business logic (5 methods)
    ├── controllers/
    │   ├── authController.js    ← Auth HTTP handlers (4 methods)
    │   ├── categoryController.js ← Category HTTP handlers (5 methods)
    │   └── productController.js ← Product HTTP handlers (5 methods)
    ├── validators/
    │   ├── authValidator.js     ← register + login validators
    │   ├── categoryValidator.js ← 3 validators, 3 reusable helpers
    │   └── productValidator.js  ← 4 validators, 7 reusable helpers
    └── routes/
        ├── index.js             ← Route aggregator (/api/v1)
        ├── authRoutes.js        ← 4 auth endpoints
        ├── categoryRoutes.js    ← 5 category endpoints
        └── productRoutes.js     ← 5 product endpoints
```

### 1.2 Layer Responsibilities

| Layer | Responsibility | May Access |
|---|---|---|
| **Routes** | URL → middleware → controller wiring | Validators, Middleware, Controllers |
| **Validators** | Request format validation + sanitization | express-validator only |
| **Middleware** | Auth verification, error formatting | JWT utils, response helpers |
| **Controllers** | Extract request data, send responses | Services, response helpers |
| **Services** | Business rules, orchestration | Repositories, AppError, utils |
| **Repositories** | Parameterized SQL queries | `query()` helper only |

> [!IMPORTANT]
> **No layer skipping.** Controllers never call repositories. Services never access `req`/`res`. Repositories never throw `AppError`.

### 1.3 Request Lifecycle

```mermaid
sequenceDiagram
    participant Client
    participant Express
    participant Auth MW
    participant Validator
    participant Controller
    participant Service
    participant Repository
    participant PostgreSQL

    Client->>Express: HTTP Request
    Express->>Express: helmet → cors → morgan → body parser
    Express->>Auth MW: Authorization: Bearer <token>
    Auth MW->>Auth MW: Verify JWT → req.user
    Auth MW->>Validator: express-validator chains
    Validator->>Validator: validateRequest (format errors)
    Validator->>Controller: req.body / req.params / req.query
    Controller->>Service: Delegate business logic
    Service->>Repository: Data access call
    Repository->>PostgreSQL: Parameterized SQL
    PostgreSQL-->>Repository: Result rows
    Repository-->>Service: Plain JS objects
    Service-->>Controller: Business result
    Controller-->>Client: sendSuccess(res, status, message, data)
```

### 1.4 Authentication Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant JWT

    Note over Client,JWT: Registration
    Client->>API: POST /auth/register {name, email, password}
    API->>API: Hash password (bcrypt, 10 rounds)
    API->>API: INSERT user
    API->>JWT: generateAccessToken({id, email})
    JWT-->>API: token (expires in 24h)
    API-->>Client: 201 {user, token}

    Note over Client,JWT: Login
    Client->>API: POST /auth/login {email, password}
    API->>API: findUserByEmail → comparePassword
    API->>JWT: generateAccessToken({id, email})
    JWT-->>API: token
    API-->>Client: 200 {user, token}

    Note over Client,JWT: Protected Request
    Client->>API: GET /categories (Authorization: Bearer token)
    API->>JWT: verifyAccessToken(token)
    JWT-->>API: {id, email} → req.user
    API-->>Client: 200 {categories}
```

### 1.5 Database Relationships

```mermaid
erDiagram
    users {
        SERIAL id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR password
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }

    categories {
        SERIAL id PK
        VARCHAR name UK
        VARCHAR description
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }

    products {
        SERIAL id PK
        INTEGER category_id FK
        VARCHAR name
        VARCHAR sku UK
        VARCHAR description
        DECIMAL price
        INTEGER quantity
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
        TIMESTAMPTZ deleted_at
    }

    categories ||--o{ products : "has many"
```

**Key Constraints:**
- `categories.name`: Unique (case-insensitive via `LOWER()` functional index)
- `products.sku`: Globally unique (includes soft-deleted)
- `products.name`: Unique per-category among active products (partial unique index)
- `products.category_id`: FK → `categories(id)` with `ON DELETE RESTRICT`
- `products.deleted_at`: Soft delete marker (`NULL` = active)

---

## Deliverable 2 — Complete API Documentation

### Response Format

All endpoints follow a consistent JSON response structure:

**Success:**
```json
{
  "success": true,
  "message": "Descriptive message",
  "data": { ... },
  "pagination": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description",
  "errors": {
    "field": ["Error message 1", "Error message 2"]
  }
}
```

---

### 2.1 Health Check

#### `GET /api/v1/health`

| Item | Value |
|---|---|
| Auth | No |
| Description | Verify the API is running |

**Response — 200:**
```json
{
  "success": true,
  "message": "API is running",
  "data": {
    "status": "healthy",
    "timestamp": "2026-07-01T14:00:00.000Z",
    "environment": "development"
  }
}
```

---

### 2.2 Authentication

#### `POST /api/v1/auth/register`

| Item | Value |
|---|---|
| Auth | No |
| Headers | `Content-Type: application/json` |

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123"
}
```

**Validation Rules:**

| Field | Rules |
|---|---|
| `name` | Required, trim, 3–100 characters |
| `email` | Required, trim, valid email, normalizeEmail, max 255 |
| `password` | Required, 8–100 characters, ≥1 uppercase, ≥1 lowercase, ≥1 number |

**201 Created:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { "id": 1, "name": "John Doe", "email": "john@example.com" },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Error Responses:**

| Status | Condition | Message |
|---|---|---|
| 400 | Validation failed | Field-level errors |
| 409 | Email taken | "Email already registered" |

---

#### `POST /api/v1/auth/login`

| Item | Value |
|---|---|
| Auth | No |
| Headers | `Content-Type: application/json` |

**Body:**
```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

**200 OK:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": 1, "name": "John Doe", "email": "john@example.com" },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Error Responses:**

| Status | Condition | Message |
|---|---|---|
| 400 | Validation failed | Field-level errors |
| 401 | Wrong credentials | "Invalid email or password" |

---

#### `POST /api/v1/auth/logout`

| Item | Value |
|---|---|
| Auth | Yes — `Authorization: Bearer <token>` |

**200 OK:**
```json
{
  "success": true,
  "message": "Logout successful",
  "data": null
}
```

> [!NOTE]
> Stateless logout — the server verifies the token is valid, then the client discards it. No server-side token blacklist.

---

#### `GET /api/v1/auth/me`

| Item | Value |
|---|---|
| Auth | Yes — `Authorization: Bearer <token>` |

**200 OK:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": 1, "name": "John Doe", "email": "john@example.com" }
  }
}
```

---

### 2.3 Categories

> All Category endpoints require `Authorization: Bearer <token>`.

#### `GET /api/v1/categories`

**200 OK:**
```json
{
  "success": true,
  "message": "Categories retrieved successfully",
  "data": [
    {
      "id": 1,
      "name": "Electronics",
      "description": "Electronic devices",
      "product_count": 3,
      "created_at": "...",
      "updated_at": "..."
    }
  ]
}
```

---

#### `GET /api/v1/categories/:id`

| Param | Rules |
|---|---|
| `id` | Positive integer |

**200 OK:** Single category with `product_count`.

**404:** `"Category not found"`

---

#### `POST /api/v1/categories`

**Body:**
```json
{
  "name": "Electronics",
  "description": "Optional description"
}
```

| Field | Rules |
|---|---|
| `name` | Required, trim, 2–100 chars |
| `description` | Optional, trim, max 500 chars |

**201 Created:** Category object (no `product_count`).

| Status | Condition | Message |
|---|---|---|
| 400 | Validation failed | Field-level errors |
| 409 | Duplicate name (case-insensitive) | "Category name already exists" |

---

#### `PUT /api/v1/categories/:id`

Same body and validation as POST. Also validates `id` (positive integer).

**200 OK:** Updated category (no `product_count`).

| Status | Condition |
|---|---|
| 404 | Category not found |
| 409 | Name taken by another category |

---

#### `DELETE /api/v1/categories/:id`

**200 OK:** `{ "success": true, "message": "Category deleted successfully", "data": null }`

| Status | Condition | Message |
|---|---|---|
| 404 | Not found | "Category not found" |
| 409 | Has products | "Cannot delete category. N product(s) are still assigned to this category" |

---

### 2.4 Products

> All Product endpoints require `Authorization: Bearer <token>`.

#### `GET /api/v1/products`

**Query Parameters:**

| Param | Type | Default | Rules |
|---|---|---|---|
| `search` | string | — | Optional, max 200 chars. Searches name AND SKU (case-insensitive, partial match) |
| `category_id` | integer | — | Optional, positive integer |
| `sort` | string | `created_at` | One of: `name`, `price`, `quantity`, `created_at` |
| `order` | string | `desc` | One of: `asc`, `desc` |
| `page` | integer | `1` | Positive integer |
| `limit` | integer | `10` | Integer 1–100 |

**200 OK:**
```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": [
    {
      "id": 1,
      "category_id": 1,
      "category_name": "Electronics",
      "name": "MacBook Pro 16 inch",
      "sku": "ELEC-MBP-001",
      "description": "...",
      "price": "2499.99",
      "quantity": 25,
      "created_at": "...",
      "updated_at": "..."
    }
  ],
  "pagination": {
    "current_page": 1,
    "per_page": 10,
    "total_items": 12,
    "total_pages": 2
  }
}
```

> [!NOTE]
> If `category_id` references a non-existent category, the result is an empty array — NOT a 404.

---

#### `GET /api/v1/products/:id`

**200 OK:** Single product with `category_name`.

**404:** `"Product not found"` (also for soft-deleted products).

---

#### `POST /api/v1/products`

**Body:**
```json
{
  "category_id": 1,
  "name": "MacBook Pro 16 inch",
  "sku": "ELEC-MBP-001",
  "description": "Optional description",
  "price": 2499.99,
  "quantity": 25
}
```

| Field | Rules |
|---|---|
| `category_id` | Required, positive integer |
| `name` | Required, trim, 2–100 chars |
| `sku` | Required, trim, 3–50 chars, alphanumeric + hyphens only (`^[A-Za-z0-9-]+$`) |
| `description` | Optional, trim, max 500 chars |
| `price` | Required, numeric, > 0 |
| `quantity` | Required, integer, ≥ 0 |

**201 Created:** Product with `category_name`.

| Status | Condition | Message |
|---|---|---|
| 400 | Validation failed | Field-level errors |
| 404 | Category not found | "Category not found" |
| 409 | Duplicate SKU (global) | "SKU already exists" |
| 409 | Duplicate name in category | "Product name already exists in this category" |

---

#### `PUT /api/v1/products/:id`

Same body and validation as POST. Also validates `id` (positive integer).

**200 OK:** Updated product with `category_name`.

| Status | Condition |
|---|---|
| 404 | Product not found (or soft-deleted) |
| 404 | Category not found |
| 409 | SKU taken by another product |
| 409 | Name taken in target category |

---

#### `DELETE /api/v1/products/:id` (Soft Delete)

**200 OK:** `{ "success": true, "message": "Product deleted successfully", "data": null }`

**404:** Product not found or already deleted.

**Soft Delete Rules:**
- Sets `deleted_at = NOW()` — row remains in database
- Product hidden from all GET endpoints
- SKU remains reserved (cannot be reused)
- Double-delete returns 404

---

## Deliverable 3 — OpenAPI 3.0 Specification

> [!TIP]
> The OpenAPI spec has been generated as a separate file. Import it into Swagger UI or Swagger Editor.

See: [openapi.yaml](file:///D:/Kuliah/Semester%206/Software%20Testing/final_project/docs/openapi.yaml)

---

## Deliverable 4 — Postman Collection Structure

### 4.1 Folder Organization

```
📁 Inventory Management API
├── 📁 Health
│   └── GET Health Check
├── 📁 Auth
│   ├── POST Register
│   ├── POST Login
│   ├── POST Logout
│   └── GET  Get Current User
├── 📁 Categories
│   ├── GET  Get All Categories
│   ├── GET  Get Category by ID
│   ├── POST Create Category
│   ├── PUT  Update Category
│   └── DEL  Delete Category
└── 📁 Products
    ├── GET  Get All Products
    ├── GET  Get All Products (with search)
    ├── GET  Get All Products (with filters)
    ├── GET  Get Product by ID
    ├── POST Create Product
    ├── PUT  Update Product
    └── DEL  Delete Product (Soft)
```

### 4.2 Environment Variables

| Variable | Initial Value | Description |
|---|---|---|
| `base_url` | `http://localhost:3000/api/v1` | API base URL |
| `token` | *(empty)* | Auto-set after Login/Register |
| `user_id` | *(empty)* | Auto-set after Register |
| `category_id` | *(empty)* | Auto-set after Create Category |
| `product_id` | *(empty)* | Auto-set after Create Product |

### 4.3 Authorization Inheritance

- **Collection-level:** `Bearer Token` → `{{token}}`
- **Auth/Register & Auth/Login:** Override to `No Auth`
- **All other requests:** Inherit from collection

### 4.4 Auto-Set Scripts (Tests tab)

**Login / Register:**
```javascript
const response = pm.response.json();
if (response.success) {
    pm.environment.set("token", response.data.token);
    pm.environment.set("user_id", response.data.user.id);
}
```

**Create Category:**
```javascript
const response = pm.response.json();
if (response.success) {
    pm.environment.set("category_id", response.data.id);
}
```

**Create Product:**
```javascript
const response = pm.response.json();
if (response.success) {
    pm.environment.set("product_id", response.data.id);
}
```

### 4.5 Recommended Execution Order

```
1. Health Check           → verify API is running
2. Register               → creates user, saves token
3. Login                  → verifies login, saves token
4. Get Current User       → verifies token works
5. Create Category        → saves category_id
6. Get All Categories     → verify listing
7. Get Category by ID     → verify single fetch
8. Update Category        → verify update
9. Create Product         → saves product_id
10. Get All Products      → verify listing + pagination
11. Get All Products (search) → verify search
12. Get All Products (filter) → verify category filter
13. Get Product by ID     → verify single fetch
14. Update Product        → verify update
15. Delete Product        → verify soft delete
16. Get Product by ID     → verify 404 after delete
17. Delete Category       → will fail if products exist (409)
18. Logout                → stateless logout
```

---

## Deliverable 5 — Flutter Integration Guide

### 5.1 Base URL

```dart
const String baseUrl = 'http://10.0.2.2:3000/api/v1'; // Android Emulator
// const String baseUrl = 'http://localhost:3000/api/v1'; // iOS Simulator / Web
```

### 5.2 Authentication Flow

```mermaid
flowchart TD
    A[App Launch] --> B{Token in storage?}
    B -->|No| C[Show Login Screen]
    B -->|Yes| D[Validate: GET /auth/me]
    D -->|200 OK| E[Navigate to Home]
    D -->|401| C
    C --> F[User submits credentials]
    F --> G[POST /auth/login]
    G -->|200| H[Save token to secure storage]
    H --> E
    G -->|401| I[Show error message]
```

### 5.3 Token Storage

```
Package: flutter_secure_storage

Write:  await secureStorage.write(key: 'access_token', value: token);
Read:   final token = await secureStorage.read(key: 'access_token');
Delete: await secureStorage.delete(key: 'access_token');
```

> [!CAUTION]
> Never store JWT tokens in SharedPreferences or plain text. Always use `flutter_secure_storage` for sensitive data.

### 5.4 Request Headers

Every authenticated request must include:

```dart
headers: {
  'Content-Type': 'application/json',
  'Authorization': 'Bearer $token',
}
```

### 5.5 Pagination Handling

The product list endpoint returns pagination metadata. Use it for infinite scroll or page-based navigation:

```dart
class PaginatedResponse<T> {
  final List<T> data;
  final int currentPage;
  final int perPage;
  final int totalItems;
  final int totalPages;

  bool get hasNextPage => currentPage < totalPages;
  bool get hasPreviousPage => currentPage > 1;
}
```

**Request pattern:**
```
GET /products?page=1&limit=20           → First page
GET /products?page=2&limit=20           → Next page
GET /products?search=mac&page=1&limit=20 → Search with pagination
```

### 5.6 Error Handling

Map API error responses to Flutter UI:

| HTTP Status | UI Action |
|---|---|
| `200`, `201` | Show success / update UI |
| `400` | Display field-level validation errors under form fields |
| `401` | Clear token → redirect to Login |
| `404` | Show "Not found" message |
| `409` | Show conflict message (e.g., "SKU already exists") |
| `500` | Show generic "Server error, please try again" |

**Error response parsing:**
```dart
if (response.statusCode >= 400) {
  final body = jsonDecode(response.body);
  final message = body['message'];       // "Validation failed"
  final errors = body['errors'];         // { "name": ["Name is required"] }

  if (response.statusCode == 401) {
    // Token expired or invalid → logout
    await secureStorage.delete(key: 'access_token');
    navigateToLogin();
  }
}
```

### 5.7 Recommended API Call Sequence

```
App Start
  └── GET /auth/me (validate stored token)
       ├── 200 → Load Dashboard
       └── 401 → Show Login

Login Screen
  └── POST /auth/login → Save token → Navigate to Dashboard

Dashboard
  ├── GET /categories (load category list)
  └── GET /products?page=1&limit=20 (load first page of products)

Category Management
  ├── POST /categories (create)
  ├── PUT /categories/:id (update)
  └── DELETE /categories/:id (delete — blocked if products exist)

Product Management
  ├── POST /products (create — requires category_id)
  ├── PUT /products/:id (update)
  ├── DELETE /products/:id (soft delete)
  └── GET /products?search=...&category_id=...&sort=...&order=... (search/filter)
```

> [!IMPORTANT]
> **Always load categories before creating a product.** The category_id dropdown must be populated from `GET /categories` before the product form is rendered.

---

## Deliverable 6 — Backend Freeze Report

### 6.1 Module Summary

| Module | Endpoints | Repository Methods | Service Methods | Validators | Status |
|---|---|---|---|---|---|
| Health | 1 | — | — | — | ✅ Frozen |
| Authentication | 4 | 3 | 4 | 2 | ✅ Frozen |
| Category | 5 | 9 | 5 | 3 | ✅ Frozen |
| Product | 5 | 10 | 5 | 4 | ✅ Frozen |
| **Total** | **15** | **22** | **14** | **9** | |

### 6.2 Endpoint Summary

| # | Method | Endpoint | Auth | Description |
|---|---|---|---|---|
| 1 | `GET` | `/api/v1/health` | No | Health check |
| 2 | `POST` | `/api/v1/auth/register` | No | Register user |
| 3 | `POST` | `/api/v1/auth/login` | No | Login |
| 4 | `POST` | `/api/v1/auth/logout` | Yes | Logout (stateless) |
| 5 | `GET` | `/api/v1/auth/me` | Yes | Get current user |
| 6 | `GET` | `/api/v1/categories` | Yes | List all categories |
| 7 | `GET` | `/api/v1/categories/:id` | Yes | Get category by ID |
| 8 | `POST` | `/api/v1/categories` | Yes | Create category |
| 9 | `PUT` | `/api/v1/categories/:id` | Yes | Update category |
| 10 | `DELETE` | `/api/v1/categories/:id` | Yes | Delete category (hard) |
| 11 | `GET` | `/api/v1/products` | Yes | List/Search/Filter products |
| 12 | `GET` | `/api/v1/products/:id` | Yes | Get product by ID |
| 13 | `POST` | `/api/v1/products` | Yes | Create product |
| 14 | `PUT` | `/api/v1/products/:id` | Yes | Update product |
| 15 | `DELETE` | `/api/v1/products/:id` | Yes | Soft-delete product |

### 6.3 Implemented Business Rules

| # | Rule | Module |
|---|---|---|
| 1 | Email must be unique | Auth |
| 2 | Password hashed with bcrypt (10 rounds) | Auth |
| 3 | JWT expires in 24 hours | Auth |
| 4 | Generic "Invalid email or password" message | Auth |
| 5 | Category name unique (case-insensitive) | Category |
| 6 | Category deletion blocked when products exist | Category |
| 7 | Delete protection counts ALL products (including soft-deleted) | Category |
| 8 | SKU globally unique (includes soft-deleted products) | Product |
| 9 | Product name unique within same category (active only) | Product |
| 10 | Category must exist before product create/update | Product |
| 11 | Soft delete sets `deleted_at` — row remains in DB | Product |
| 12 | Soft-deleted products invisible via all GET endpoints | Product |
| 13 | Soft-deleted product's SKU remains reserved | Product |
| 14 | Double-delete returns 404 | Product |
| 15 | Cannot update a soft-deleted product | Product |

### 6.4 Supported Features

| Feature | Status |
|---|---|
| JWT Stateless Authentication | ✅ |
| Password Hashing (bcrypt) | ✅ |
| Parameterized SQL (injection-safe) | ✅ |
| Input Validation (express-validator) | ✅ |
| Grouped Field-Level Error Messages | ✅ |
| Case-Insensitive Uniqueness | ✅ |
| Pagination (page + limit + total) | ✅ |
| Search (name + SKU, partial match) | ✅ |
| Category Filtering | ✅ |
| Configurable Sorting (4 columns × 2 directions) | ✅ |
| Soft Delete with SKU Reservation | ✅ |
| Delete Protection (FK enforcement) | ✅ |
| Global Error Handler | ✅ |
| CORS (Flutter cross-origin) | ✅ |
| Helmet (security headers) | ✅ |
| Morgan (request logging) | ✅ |
| Versioned API (`/api/v1`) | ✅ |

### 6.5 Testing Status

| Module | Postman Tests | Status |
|---|---|---|
| Authentication | Register, Login, Logout, Get Me | ✅ All Passed |
| Category | CRUD, Uniqueness, Delete Protection | ✅ All Passed |
| Product | CRUD, Search, Filter, Sort, Pagination, Soft Delete | ✅ All Passed |

### 6.6 Freeze Declaration

> **✅ The backend is approved and frozen.**
>
> - 3 modules implemented (Auth, Category, Product)
> - 15 endpoints operational
> - 15 business rules enforced
> - All Postman tests passed
> - No outstanding bugs
>
> **The next phase of the project is Flutter frontend development.**
