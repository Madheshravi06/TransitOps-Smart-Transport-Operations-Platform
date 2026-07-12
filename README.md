# TransitOps: Smart Transport Operations Platform

TransitOps is an enterprise-level transport management and fleet logistics SaaS platform. Built as a high-performance, container-ready application, it provides real-time vehicle diagnostics, driver safety ratings, automated trip compliance lifecycles, and expense tracking.

## Technical Architecture

### Backend
- **Express.js + TypeScript**: Strongly-typed request/response handling.
- **Prisma ORM**: Modern database access layer with relational mappings.
- **PostgreSQL**: Robust persistence layer with indexing, database triggers, views, and stored procedures.
- **JWT + RBAC**: JWT Access & Refresh Token rotation combined with strict Role-Based Access Control guards.

### Frontend
- **React 19 + Vite**: High-performance Single Page Application bundling.
- **Tailwind CSS**: Sleek glassmorphism and modern dark/light system stylesheets.
- **Recharts**: Interactive KPI and analytics visualizers.
- **Lucide React**: Clean vector icons.

---

## Installation & Set-Up

### Prerequisites
- Node.js (v18+)
- PostgreSQL (Active instance running locally or via Docker)

### 1. Database Configuration
1. Open server environment parameters inside `server/.env` and update the connection URL:
   ```env
   DATABASE_URL="postgresql://<user>:<password>@localhost:5432/transitops?schema=public"
   ```
2. Run database structure script if setting up manually or run migrations:
   ```bash
   # From root directory:
   cd server
   npx prisma db push
   npx prisma db seed
   ```

### 2. Run Locally
To run both server (API port: 5000) and client (Vite port: 3000) concurrently:
1. Run dependencies installation:
   ```bash
   # In root directory:
   npm run install:all
   ```
2. Fire up the development environment:
   ```bash
   # In root directory:
   npm run dev
   ```

---

## User Accounts (Password: `password123`)

| Email | User Role | Access Scope |
|---|---|---|
| `admin@transitops.com` | **Admin** | Full system permissions & deletion actions. |
| `manager@transitops.com` | **Fleet Manager** | Full read/write over trip planning, dispatch, maintenance logging. |
| `safety@transitops.com` | **Safety Officer** | Monitor driver profiles, upload driving license documentation. |
| `finance@transitops.com` | **Financial Analyst** | Review cost parameters, file expense invoices. |
| `driver@transitops.com` | **Driver** | Read-only trip assignment reviews. |

---

## Key Features & Automated Validations

1. **Trip Dispatch Guards**: Cannot dispatch a trip if the vehicle is in shop (`InShop`) or retired (`Retired`). Automatically locks vehicle and driver status to `OnTrip` upon dispatch.
2. **Auto-restoring States**: Completing or cancelling a route automatically resets the driver and vehicle status back to `Available`, updates vehicle odometer, and logs fuel expenses.
3. **AI Predictor Tool**: Uses linear regression models to predict mechanical service intervals based on odometer mileage.
