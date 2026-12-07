# MediRescue — Complete Healthcare Management System

MediRescue is a full-stack healthcare management web application designed to connect **patients**, **doctors**, and **hospitals** on a centralized platform. It includes hospital & doctor directories, conflict-free appointment booking, role-based dashboards (Patient, Doctor, Admin), emergency 112 guidance, and educational first-aid resources.

---

## Technology Stack

- **Frontend:** React.js (v18), Vite, React Router DOM, Axios, Lucide React Icons, HTML5, CSS3
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), Password Hashing (`bcryptjs`), Helmet, CORS
- **Database:** PostgreSQL (`pg` / `node-postgres`)
- **Testing:** Node Test Runner + Supertest (Backend), Vitest + React Testing Library (Frontend)

---

## Project Structure

```text
MediRescue/
├── frontend/
│   ├── public/images/       # Local SVG healthcare illustrations & avatars
│   └── src/
│       ├── __tests__/       # Vitest + React Testing Library UI tests
│       ├── components/      # Navbar, Footer, Logo, Cards, Modal, ProtectedRoute
│       ├── context/         # AuthContext for JWT session & user state
│       ├── hooks/           # useAuth hook
│       ├── layouts/         # MainLayout wrapper
│       ├── pages/           # Home, Services, Hospitals, Doctors, Appointments, First Aid, Emergency, About, Contact, Auth, Dashboards
│       ├── services/        # Axios API client & domain service modules
│       ├── styles/          # CSS variables (#1677D2 primary theme) & global styles
│       ├── App.jsx
│       └── main.jsx
├── backend/
│   ├── config/              # Environment loader & PostgreSQL pool
│   ├── controllers/         # REST API request handlers
│   ├── middleware/          # JWT authentication, RBAC authorization, error mapping
│   ├── models/              # Parameterized SQL queries
│   ├── routes/              # Express route definitions
│   ├── utils/               # ApiError, validators, slot generator, initDb script
│   ├── app.js               # Express application instance
│   └── server.js            # HTTP server entrypoint
├── database/
│   ├── schema.sql           # PostgreSQL tables, constraints, & double-booking index
│   └── seed.sql             # Sample development hospitals, doctors, & test accounts
├── tests/backend/           # Backend unit & Supertest API integration tests
├── .env.example
└── package.json
```

---

## Database Schema Overview

- `users`: Authentication accounts (`patient`, `doctor`, `admin`) with `bcryptjs` password hashes.
- `patients`: Patient health profile (date of birth, gender, blood group, allergies, emergency contact).
- `hospitals`: Sample hospital records (address, city, facilities `TEXT[]`, bed capacity, 24/7 emergency flag).
- `doctors`: Specialist profiles linked to hospitals, qualifications, experience, fee, and availability status.
- `doctor_availability`: Weekly consultation windows per doctor (`day_of_week`, `start_time`, `end_time`, `slot_duration_minutes`).
- `appointments`: Bookings with a partial unique index `uq_active_doctor_slot` preventing double-booking of active slots.
- `contact_messages`: Persisted contact form inquiries.

---

## Setup & Running Locally

### 1. Prerequisites
- Node.js 20+
- PostgreSQL 14+ (local or cloud PostgreSQL such as Neon / Supabase)

### 2. Install Dependencies
```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

### 3. Configure Environment Variables
Copy `.env.example` to `backend/.env` (or root `.env`) and fill in your PostgreSQL connection string and JWT secret:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/medirescue
PGSSL=false
JWT_SECRET=replace_with_a_strong_64_char_random_secret
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Initialize & Seed PostgreSQL
Ensure the `medirescue` database exists in PostgreSQL, then run:
```bash
npm run db:init
```
*(Or execute `database/schema.sql` followed by `database/seed.sql` using `psql`.)*

### 5. Run Development Servers
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

---

## Sample Development Accounts (Seeded by `database/seed.sql`)

| Role | Email | Development Password |
| :--- | :--- | :--- |
| Administrator | `admin@medirescue.dev` | `Admin@1234` |
| Doctor | `aarav.sharma@medirescue.dev` | `Doctor@1234` |
| Patient | `ananya.verma@medirescue.dev` | `Patient@1234` |

> **Note:** Change all passwords and secrets before deploying to any public environment.

---

## REST API Endpoints

- `GET /api/health` — API & PostgreSQL connectivity check
- `POST /api/auth/register` | `POST /api/auth/login` | `GET /api/auth/me` | `PATCH /api/auth/change-password`
- `GET /api/hospitals` | `GET /api/hospitals/filters` | `GET /api/hospitals/:id` | `POST/PUT/DELETE /api/hospitals/:id` (Admin)
- `GET /api/doctors` | `GET /api/doctors/specializations` | `GET /api/doctors/:id` | `GET /api/doctors/:id/slots?date=YYYY-MM-DD` | `POST/PUT/DELETE /api/doctors/:id` (Admin)
- `GET /api/doctors/dashboard/me` (Doctor)
- `GET/PUT /api/patients/me` | `GET /api/patients/me/dashboard` (Patient) | `GET /api/patients` (Admin)
- `POST /api/appointments` | `GET /api/appointments/my` | `PATCH /api/appointments/:id/cancel` | `PATCH /api/appointments/:id/status` (Doctor/Admin)
- `GET /api/admin/stats` | `GET /api/admin/users` | `PATCH /api/admin/users/:id/status` | `GET /api/admin/messages` (Admin)
- `POST /api/contact` — Submit contact message

---

## Automated Tests

Run both backend and frontend test suites:
```bash
npm test
```

Build frontend for production:
```bash
npm run build
```

---

## Healthcare & Emergency Disclaimer

- All hospitals, doctors, and schedules seeded in this project are **sample development records**.
- First-aid instructions are provided strictly for **educational awareness** and are not a substitute for professional medical advice or training.
- MediRescue is **not a replacement for emergency services**. In any medical emergency in India, dial **112** or **108** immediately.
