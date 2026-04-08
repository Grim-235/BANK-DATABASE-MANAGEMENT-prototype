# Bank Management System

A complete, production-ready web application for banking operations with customer management, account handling, transactions, loans, and employee management.

## Tech Stack

### Backend
- Node.js + Express
- TypeScript
- PostgreSQL (Supabase)
- JWT Authentication

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS + shadcn/ui components
- Recharts for analytics

---

## Step 1: Create Supabase Project

1. Go to https://supabase.com and create a free account
2. Create a new project (name: "Bank CMS")
3. Wait for the project to provision
4. Go to **Settings > Database**
5. Find your connection string (it looks like: `postgresql://postgres:[PASSWORD]@db.xxxxxx.supabase.co:5432/postgres`)
6. **Important**: Reset your database password in Settings > Database to get the correct password

---

## Step 2: Backend Setup

```bash
cd backend
npm install
```

Create `.env` file (copy from `.env.example`):

```env
PORT=5000
NODE_ENV=development
SUPABASE_DB_URL=postgresql://postgres:YOUR_PASSWORD@db.xxxxxx.supabase.co:5432/postgres
JWT_SECRET=bank_management_secret_key_32_chars_min
JWT_REFRESH_SECRET=bank_refresh_secret_key_32_chars_min
JWT_EXPIRE=1h
JWT_REFRESH_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

Start the backend:
```bash
npm run dev
```

---

## Step 3: Frontend Setup

Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```

---

## Step 4: Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

---

## Login Credentials

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | Admin |
| manager | admin123 | Manager |
| cashier1 | admin123 | Cashier |
| cashier2 | admin123 | Cashier |

---

## Features

- **Dashboard**: Real-time statistics with charts (transaction volume, account distribution, branch deposits)
- **Customers**: Full KYC management with search, filter, status management, CSV export
- **Accounts**: Savings, Current, Fixed Deposit, Recurring Deposit with statements
- **Transactions**: Deposit, Withdraw, Transfer with daily summary
- **Loans**: Personal, Home, Vehicle, Education, Gold loans with EMI calculator & schedule
- **Employees**: Role-based management (Admin, Manager, Cashier) with branch assignment
- **Branches**: Create branches with auto-generated IFSC codes

---

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /api/auth/login` | Login |
| `GET /api/dashboard/stats` | Dashboard statistics |
| `GET /api/dashboard/monthly-transactions` | Monthly volume chart data |
| `GET /api/customers` | List customers |
| `POST /api/customers` | Create customer |
| `GET /api/accounts` | List accounts |
| `POST /api/accounts` | Create account |
| `GET /api/accounts/:id/statement` | Account statement |
| `POST /api/transactions/deposit` | Cash deposit |
| `POST /api/transactions/withdraw` | Cash withdrawal |
| `POST /api/transactions/transfer` | Transfer funds |
| `GET /api/loans` | List loans |
| `POST /api/loans` | Create loan |
| `POST /api/loans/calculate-emi` | EMI calculator |
| `GET /api/employees/branches` | List branches |
| `POST /api/employees/branches` | Create branch |

---

## Project Structure

```
bank-management-system/
├── backend/
│   ├── src/
│   │   ├── config/         # Database config
│   │   ├── controllers/    # API controllers
│   │   ├── middleware/    # Auth middleware
│   │   ├── routes/        # API routes
│   │   ├── utils/         # DB setup & seed
│   │   └── index.ts       # Entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── pages/         # Page components
│   │   ├── store/         # State management
│   │   ├── lib/           # API client
│   │   └── types/         # TypeScript types
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── README.md
└── .env.example
```

---

## Troubleshooting

**Connection refused**: Make sure your Supabase project is running and the password is correct.

**Tables not created**: The backend auto-creates tables on first run. Check the terminal for any errors.

**Authentication errors**: Ensure JWT_SECRET is at least 32 characters long.