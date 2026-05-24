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

## 📡 API Reference

### Auth Routes — `/api/auth`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/register` | Public | Alumni registration (requires valid reg number) |
| POST | `/register-student` | Public | Student registration |
| POST | `/login` | Public | Login → returns JWT |
| GET | `/me` | Private | Get current user profile |
| PUT | `/update-mobile` | Private | Update mobile number |
| PUT | `/update-password` | Private | Change password |

### User Routes — `/api/users`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/alumni` | Private | Search alumni (with filters) |
| GET | `/stats` | Admin | Dashboard statistics |
| GET | `/` | Admin | All users (filterable) |
| GET | `/:id` | Private | Get user by ID |
| PUT | `/profile` | Private | Update own profile |
| PUT | `/:id/toggle-status` | Admin | Activate/deactivate user |

### Registration Number Routes — `/api/registration`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Admin | List all reg numbers |
| POST | `/` | Admin | Add single reg number |
| POST | `/bulk` | Admin | Bulk upload (CSV parsed) |
| POST | `/verify` | Public | Verify a reg number (used during registration) |
| DELETE | `/:id` | Admin | Delete unused reg number |

### Events Routes — `/api/events`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Private | List published events |
| GET | `/admin/all` | Admin | All events including unpublished |
| GET | `/:id` | Private | Event details |
| POST | `/` | Admin/Alumni | Create event |
| PUT | `/:id` | Admin/Alumni | Update event |
| DELETE | `/:id` | Admin | Delete event |
| POST | `/:id/register` | Private | Register for event |
| DELETE | `/:id/unregister` | Private | Unregister from event |

### Mentorship Routes — `/api/mentorship`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Private | Get own requests (sent or received) |
| GET | `/admin/all` | Admin | All mentorship pairs |
| POST | `/` | Private | Send mentorship request |
| PUT | `/:id/respond` | Alumni | Accept or reject request |

### Announcement Routes — `/api/announcements`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Private | Get announcements (filtered by audience) |
| POST | `/` | Admin | Create announcement |
| PUT | `/:id` | Admin | Update announcement |
| DELETE | `/:id` | Admin | Delete announcement |

---

## 👥 Role-Based Access Control

| Feature | Admin | Alumni | Student |
|---------|-------|--------|---------|
| Dashboard | ✅ (stats) | ✅ | ✅ |
| Alumni Directory | ✅ | ✅ | ✅ |
| View Alumni Profiles | ✅ | ✅ | ✅ |
| Create Events | ✅ | ✅ | ❌ |
| Register for Events | ✅ | ✅ | ✅ |
| Send Mentorship Request | ✅ | ✅ | ✅ |
| Accept/Reject Mentorship | ✅ | ✅ (own) | ❌ |
| Create Announcements | ✅ | ❌ | ❌ |
| Manage Users | ✅ | ❌ | ❌ |
| Manage Reg Numbers | ✅ | ❌ | ❌ |
| Edit Own Profile | ✅ | ✅ | ✅ |

---

## 🗃️ MongoDB Schemas

### User
```
name, email, password (bcrypt), role (admin/alumni/student),
registrationNumber, mobile, mobileVerified,
bio, graduationYear, degree, department,
currentCompany, currentRole, location, linkedIn,
skills[], profilePicture, isActive, profileComplete
```

### PreloadedReg
```
registrationNumber (unique), assignedName,
graduationYear, department, degree,
isUsed, usedBy (ref: User), addedBy (ref: User)
```

### Event
```
title, description, eventType, date, endDate,
location, isVirtual, virtualLink,
organizer (ref: User), registrations[{user, registeredAt, attended}],
maxCapacity, isPublished, tags[]
```

### Mentorship
```
mentor (ref: User), mentee (ref: User),
status (pending/accepted/rejected/completed/cancelled),
message, goals, domain, responseMessage,
sessions[{date, notes, duration}]
```

### Announcement
```
title, content, author (ref: User),
category (news/achievement/opportunity/general),
targetAudience (all/alumni/students),
isPinned, isPublished, views
```

---

## 🎨 Frontend Pages

| Route | Page | Access |
|-------|------|--------|
| `/` | Landing Page | Public |
| `/login` | Login | Public |
| `/register` | Alumni Registration (2-step) | Public |
| `/register-student` | Student Registration | Public |
| `/dashboard` | Role-based Dashboard | All roles |
| `/alumni-directory` | Search & browse alumni | All roles |
| `/profile/:id` | View alumni profile | All roles |
| `/profile` | Edit own profile | All roles |
| `/events` | Events listing & registration | All roles |
| `/mentorship` | Mentorship requests | All roles |
| `/announcements` | News & announcements | All roles |
| `/users` | User management table | Admin only |
| `/registrations` | Registration number management | Admin only |

---

## 🔧 Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/alumni_platform
JWT_SECRET=your_super_secret_key_minimum_32_chars
JWT_EXPIRES_IN=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

---

## 📦 Bulk Registration Upload Format

Use the Bulk Upload feature (CSV format):
```
RegNumber, StudentName, Department, Degree, GraduationYear
2019CS001, John Smith, CSE, B.Tech, 2023
2019CS002, Jane Doe, ECE, B.Tech, 2023
2020ME001, Bob Wilson, ME, B.Tech, 2024
```

---

## 🛡️ Security Features

- **JWT Authentication** — stateless, expiry configurable
- **bcrypt Password Hashing** — cost factor 12
- **Helmet.js** — HTTP security headers
- **CORS** — origin-restricted to frontend URL
- **RBAC Middleware** — every sensitive route protected
- **Reg Number Verification** — prevents unauthorized alumni registration
- **Account Deactivation** — admin can disable accounts without deletion

---

## 🧰 Tech Stack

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
