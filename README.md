# AlumniConnect — Full-Stack Alumni Networking Platform

A production-ready MERN stack platform for alumni engagement, mentorship, events, and institutional communication with secure role-based access control.

---

## 🏗️ Architecture Overview

```
alumni-platform/
├── backend/                   # Node.js + Express API
│   ├── config/db.js           # MongoDB connection
│   ├── models/                # Mongoose schemas
│   │   ├── User.js            # Alumni / Student / Admin
│   │   ├── PreloadedReg.js    # Admin pre-loaded reg numbers
│   │   ├── Event.js           # Events & registrations
│   │   ├── Mentorship.js      # Mentorship requests
│   │   └── Announcement.js    # News & announcements
│   ├── controllers/           # Business logic
│   ├── routes/                # REST API routes
│   ├── middleware/auth.js     # JWT + RBAC middleware
│   └── server.js              # Express entry point
│
└── frontend/                  # React + Vite + Tailwind
    └── src/
        ├── api/axios.js        # Axios instance with interceptors
        ├── context/            # React context (Auth)
        ├── components/common/  # Layout, Sidebar, ProtectedRoute
        └── pages/              # All page components
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install
npm start
```

### 2. Seed the Admin Account

```bash
curl -X POST http://localhost:5000/api/seed-admin \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@alumni.com","password":"Admin@123"}'
```

> This route works **only once** — if an admin already exists it returns an error.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173`

---

## 🔐 Authentication & Registration Flow

### Alumni Registration (Secure)
1. Admin pre-loads registration numbers via dashboard or API
2. Alumni visits `/register` and enters their reg number
3. System verifies against preloaded database (unused only)
4. On success, alumni completes account creation
5. Reg number marked as used, linked to the new user

### Student Registration
- Simple self-registration at `/register-student`
- No reg number required
- Role set to `student` automatically

### Admin Bootstrap
- POST `/api/seed-admin` creates the first admin (one-time only)
- Admin can then manage everything from the dashboard

---


| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS v4 |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose ODM |
| Auth | JWT, bcryptjs |
| HTTP Client | Axios (with interceptors) |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Routing | React Router DOM v6 |
| Security | Helmet, CORS, express-validator |
