# ⚡ PrimeTrade.ai — Backend Developer Intern Assignment

A production-ready **REST API** with Authentication, Role-Based Access Control, and a polished frontend UI — built for the PrimeTrade.ai internship assignment.

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20 |
| Framework | Express.js 4 |
| Database | MongoDB + Mongoose |
| Auth | JWT (access + refresh tokens) |
| Hashing | bcryptjs (salt rounds: 12) |
| Validation | express-validator |
| API Docs | Swagger / OpenAPI 3.0 |
| Logging | Winston |
| Security | Helmet, CORS, Rate Limiting |
| Frontend | Vanilla JS (Single Page App) |
| Deployment | Docker + Docker Compose |

---

## 📁 Project Structure

```
primetrade-api/
├── src/
│   ├── app.js                    # Express app setup (middleware, routes)
│   ├── server.js                 # Server entry point
│   ├── config/
│   │   ├── database.js           # MongoDB connection
│   │   └── swagger.js            # OpenAPI 3.0 specification
│   ├── controllers/
│   │   ├── auth.controller.js    # Register, login, logout, refresh
│   │   ├── task.controller.js    # CRUD for tasks
│   │   └── admin.controller.js   # Admin-only operations
│   ├── middleware/
│   │   ├── auth.middleware.js    # JWT protect + role authorize
│   │   ├── error.middleware.js   # Global error handler
│   │   └── validate.middleware.js# express-validator handler
│   ├── models/
│   │   ├── user.model.js         # User schema + password hashing
│   │   └── task.model.js         # Task schema with indexes
│   ├── routes/
│   │   └── v1/
│   │       ├── auth.routes.js    # /api/v1/auth
│   │       ├── task.routes.js    # /api/v1/tasks
│   │       └── admin.routes.js   # /api/v1/admin
│   └── utils/
│       ├── jwt.utils.js          # Token generation/verification
│       ├── logger.js             # Winston logger
│       └── response.utils.js     # Standardized API responses
├── frontend/
│   └── index.html                # Complete SPA frontend
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── SCALABILITY.md
└── README.md
```

---

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# 1. Clone the repo
git clone https://github.com/yourusername/primetrade-api.git
cd primetrade-api

# 2. Create env file
cp .env.example .env
# Edit .env with your secrets!

# 3. Start everything
docker-compose up -d

# API:      http://localhost:5000
# Docs:     http://localhost:5000/api-docs
# Frontend: Open frontend/index.html in your browser
```

### Option 2: Local Development

```bash
# Prerequisites: Node.js 18+, MongoDB running locally

npm install

cp .env.example .env
# Set MONGO_URI to your MongoDB instance

npm run dev
# Server starts on http://localhost:5000
```

---

## 🔗 API Endpoints

### Auth — `/api/v1/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/register` | ❌ | Register new user |
| POST | `/login` | ❌ | Login, returns JWT |
| POST | `/refresh` | ❌ | Refresh access token |
| GET | `/me` | ✅ | Get current user |
| POST | `/logout` | ✅ | Logout, invalidate refresh token |
| PATCH | `/change-password` | ✅ | Change password |

### Tasks — `/api/v1/tasks`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | ✅ | Get all tasks (with filters, pagination) |
| POST | `/` | ✅ | Create a task |
| GET | `/:id` | ✅ | Get single task |
| PUT | `/:id` | ✅ | Full update |
| PATCH | `/:id` | ✅ | Partial update |
| DELETE | `/:id` | ✅ | Delete task |

**Query params for GET /tasks:**
- `status` — `todo` | `in_progress` | `done`
- `priority` — `low` | `medium` | `high`
- `search` — full-text search
- `page`, `limit` — pagination
- `sort` — e.g. `-createdAt`

### Admin — `/api/v1/admin` _(admin role required)_

| Method | Endpoint | Description |
|---|---|---|
| GET | `/stats` | Platform statistics |
| GET | `/users` | All users (paginated) |
| PATCH | `/users/:id` | Update user role/status |
| DELETE | `/users/:id` | Delete user + cascade tasks |

---

## 🔐 Authentication Flow

```
Register/Login → Access Token (7d) + Refresh Token (30d, httpOnly cookie)
             ↓
   Every API request: Authorization: Bearer <accessToken>
             ↓
   Token expired → POST /auth/refresh → new Access Token
             ↓
   Logout → Server clears refreshToken, client clears storage
```

---

## 🗄️ Database Schema

### Users Collection
```js
{
  name:         String (2-50 chars),
  email:        String (unique, lowercase),
  password:     String (bcrypt, select: false),
  role:         Enum['user', 'admin'],
  isActive:     Boolean,
  lastLogin:    Date,
  refreshToken: String (select: false),
  createdAt:    Date,
  updatedAt:    Date
}
Indexes: email (unique), role
```

### Tasks Collection
```js
{
  title:       String (3-100 chars),
  description: String (max 1000),
  status:      Enum['todo', 'in_progress', 'done'],
  priority:    Enum['low', 'medium', 'high'],
  dueDate:     Date,
  tags:        [String],
  owner:       ObjectId → User,
  createdAt:   Date,
  updatedAt:   Date
}
Indexes: (owner, status), (owner, createdAt), text(title, description)
Virtual: isOverdue
```

---

## 🛡️ Security Practices

- **Passwords** hashed with bcrypt (12 salt rounds)
- **JWT** access tokens expire in 7d; refresh tokens in 30d
- **Refresh tokens** stored server-side (invalidated on logout)
- **Rate limiting** — 100 req/15min globally; 20 req/15min on auth routes
- **Helmet** sets 15+ security headers (XSS, CSRF, clickjacking)
- **Input validation** on all endpoints via express-validator
- **HTML escaping** on all user-provided data
- **Request size limit** — 10kb body limit
- **Passwords never returned** in API responses (select: false)
- **CORS** restricted to configured client origin

---

## 📄 API Documentation

Interactive Swagger UI: `http://localhost:5000/api-docs`

All endpoints are documented with:
- Request body schemas
- Response schemas
- Authentication requirements
- Error codes

---

## 🧪 Sample API Calls

```bash
# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","password":"SecurePass123"}'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -d '{"email":"jane@example.com","password":"SecurePass123"}'

# Create task (use token from login response)
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Build the API","priority":"high","status":"in_progress"}'

# Get tasks with filters
curl "http://localhost:5000/api/v1/tasks?status=todo&priority=high&page=1" \
  -H "Authorization: Bearer <token>"
```

---

## 🌐 Frontend

Open `frontend/index.html` in your browser (no build step needed).

Features:
- ✅ Register & Login with validation
- ✅ Protected dashboard (JWT required)
- ✅ Full CRUD for tasks
- ✅ Filters by status, priority, search
- ✅ Pagination
- ✅ Admin panel (user management + stats)
- ✅ Token viewer + copy
- ✅ Persists session via localStorage

---

## 📊 Health Check

```
GET /health
→ { success: true, status: "healthy", version: "1.0.0" }
```

---

## 👤 Author

Built for PrimeTrade.ai Backend Developer Intern Assignment  
Stack: Node.js · Express · MongoDB · JWT · Docker
