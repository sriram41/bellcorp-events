# Bellcorp Events — MERN Stack Event Management Application

A full-featured event management platform built with **MongoDB, Express.js, React, Node.js**.

---

## 📁 Folder Structure

```
bellcorp-events/
├── backend/                    # Node.js + Express API
│   ├── controllers/
│   │   ├── authController.js   # Register, login, profile
│   │   ├── eventController.js  # CRUD + search + pagination
│   │   └── registrationController.js  # Register/cancel events
│   ├── middleware/
│   │   └── auth.js             # JWT protect + adminOnly
│   ├── models/
│   │   ├── User.js             # User schema
│   │   ├── Event.js            # Event schema with text indexes
│   │   └── Registration.js     # Registration schema
│   ├── routes/
│   │   ├── auth.js
│   │   ├── events.js
│   │   ├── registrations.js
│   │   └── users.js
│   ├── seed.js                 # Database seeder with sample data
│   ├── server.js               # Entry point
│   ├── .env.example
│   └── package.json
│
├── frontend/                   # React + Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── common/
│   │   │   │   └── ProtectedRoute.jsx
│   │   │   ├── events/
│   │   │   │   ├── EventCard.jsx
│   │   │   │   ├── EventCard.module.css
│   │   │   │   ├── EventFilters.jsx
│   │   │   │   └── EventFilters.module.css
│   │   │   └── layout/
│   │   │       ├── Navbar.jsx
│   │   │       ├── Navbar.module.css
│   │   │       ├── Footer.jsx
│   │   │       └── Footer.module.css
│   │   ├── context/
│   │   │   ├── authStore.js    # Zustand auth state
│   │   │   └── eventStore.js   # Zustand events state
│   │   ├── pages/
│   │   │   ├── Home.jsx        # Landing page
│   │   │   ├── Events.jsx      # Browse events (infinite scroll)
│   │   │   ├── EventDetail.jsx # Event detail + register
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx   # User dashboard
│   │   │   ├── MyRegistrations.jsx
│   │   │   └── NotFound.jsx
│   │   ├── styles/
│   │   │   └── globals.css     # Design system
│   │   ├── utils/
│   │   │   └── api.js          # Axios instance
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
│
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works)

### 1. Clone & Install

```bash
# Clone the repo
git clone <your-repo-url>
cd bellcorp-events

# Install all dependencies
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/bellcorp-events
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=30d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 3. Configure Frontend

```bash
cd frontend
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Seed the Database

```bash
cd backend
npm run seed
```

This creates:
- 12 sample events across various categories
- Admin account: `admin@bellcorp.com` / `admin123`
- User account: `user@bellcorp.com` / `user123`

### 5. Run Development Servers

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

---

## 🧱 Tech Stack & Architecture

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + Vite | UI framework |
| State | Zustand | Global state management |
| Routing | React Router v6 | Client-side routing |
| HTTP | Axios | API calls |
| Styling | CSS Modules | Scoped styling |
| Backend | Node.js + Express | REST API |
| Database | MongoDB + Mongoose | Data persistence |
| Auth | JWT (jsonwebtoken) | Token-based authentication |
| Security | bcryptjs | Password hashing |
| Validation | express-validator | Input validation |

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | 🔒 | Get current user |
| PUT | `/api/auth/profile` | 🔒 | Update profile |

### Events
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/events` | Public | List events (paginated, filtered) |
| GET | `/api/events/featured` | Public | Get featured events |
| GET | `/api/events/:id` | Public | Get single event |
| POST | `/api/events` | 🔒 Admin | Create event |
| PUT | `/api/events/:id` | 🔒 Admin | Update event |
| DELETE | `/api/events/:id` | 🔒 Admin | Delete event |

### Registrations
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/registrations/:eventId` | 🔒 | Register for event |
| DELETE | `/api/registrations/:eventId` | 🔒 | Cancel registration |
| GET | `/api/registrations/my/all` | 🔒 | Get my registrations |
| GET | `/api/registrations/check/:eventId` | 🔒 | Check if registered |

### Events Query Parameters
```
GET /api/events?page=1&limit=12&search=react&category=Technology&location=Hyderabad&dateFrom=2025-03-01&sort=-date&status=upcoming
```

---

## 🗄️ Database Design

### User Schema
```js
{ name, email, password (hashed), role, avatar, timestamps }
```

### Event Schema
```js
{ title, organizer, location, date, endDate, description,
  capacity, registeredCount, category, tags[], price,
  isFeatured, status, createdBy (ref User), timestamps }
// Indexes: text (title, description, location, organizer, tags)
//          date, category, status
```

### Registration Schema
```js
{ user (ref), event (ref), status, registrationNumber,
  cancelledAt, timestamps }
// Unique compound index: { user, event }
```

---

## ✨ Key Features

- **JWT Authentication** — secure login/register with protected routes
- **Full-text Search** — MongoDB text indexes across title, description, location, tags
- **Dynamic Filtering** — by category, location, date range, status
- **Infinite Scroll** — IntersectionObserver-based lazy loading
- **Optimistic UI** — instant feedback on registration actions
- **Atomic Registration** — MongoDB transactions prevent double-booking
- **Capacity Management** — real-time seat tracking with visual indicators
- **User Dashboard** — stats, upcoming events, past event history
- **Rate Limiting** — 200 req/15min per IP
- **Persistent Browse State** — Zustand preserves filters across navigation

---

## 🚢 Deployment

### Backend (Render)
1. Connect GitHub repo to Render
2. Set root directory: `backend`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add all environment variables from `.env.example`
6. Set `NODE_ENV=production`, `FRONTEND_URL=https://your-app.vercel.app`

### Frontend (Vercel)
1. Connect GitHub repo to Vercel
2. Set root directory: `frontend`
3. Add env variable: `VITE_API_URL=https://your-backend.onrender.com/api`

---

## 📬 Contact

Assignment submission: engineering@bellcorpstudio.com
