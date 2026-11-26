# FinanceFlow - Implementation Plan

## 1. Project Overview
**FinanceFlow** is a modern, production-grade SaaS personal finance and expense management platform built with Next.js (App Router), TypeScript, Tailwind CSS, Prisma, and SQLite. Inspired by Linear and Vercel's clean, high-contrast, minimalist design aesthetics.

---

## 2. Tech Stack & Dependencies
- **Framework:** Next.js (App Router, React 19/18, TypeScript)
- **Styling & UI:** Tailwind CSS, Lucide React, class-variance-authority, clsx, tailwind-merge
- **Charts & Visualization:** Recharts
- **Database & ORM:** SQLite with Prisma ORM
- **Authentication:** JWT in HTTP-Only Cookies with `jose` & `bcryptjs`
- **Validation:** Zod + React Hook Form
- **Data Export:** Built-in CSV & JSON serialization utilities

---

## 3. Database Schema (Prisma / SQLite)

```prisma
model User {
  id           String        @id @default(cuid())
  email        String        @unique
  name         String
  passwordHash String
  currency     String        @default("USD") // USD, EUR, GBP, JPY, etc.
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt
  transactions Transaction[]
  budgets      Budget[]
}

model Transaction {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  type        String   // "INCOME" | "EXPENSE"
  amount      Float
  category    String   // e.g., "Housing", "Food & Dining", "Salary", etc.
  date        DateTime @default(now())
  description String
  notes       String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId, date])
}

model Budget {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  category  String
  amount    Float
  month     String   // "YYYY-MM"
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([userId, category, month])
}
```

---

## 4. API Routes & Server Actions

| Route / Action | Method | Description |
|---|---|---|
| `/api/auth/register` | POST | Register new account, hash password, set auth cookie |
| `/api/auth/login` | POST | Verify credentials, issue JWT in secure HTTP-only cookie |
| `/api/auth/logout` | POST | Clear auth cookie |
| `/api/auth/me` | GET | Retrieve authenticated user profile |
| `/api/transactions` | GET | List user transactions with search, filter, and sort |
| `/api/transactions` | POST | Create new income or expense transaction |
| `/api/transactions/[id]` | PUT / DELETE | Update or delete a transaction |
| `/api/analytics` | GET | Aggregated monthly totals, category breakdown, KPI metrics |
| `/api/budgets` | GET / POST | Get and set category budgets |
| `/api/export` | GET | Export user transactions as CSV or JSON |
| `/api/settings` | PUT | Update user profile (name, currency) |

---

## 5. Component Hierarchy & Page Architecture

```text
/src
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx          # Login & 1-click Demo Account Login
│   │   └── register/page.tsx       # User Registration
│   ├── (dashboard)/
│   │   ├── layout.tsx              # App Shell: Sidebar, TopBar, Mobile Nav, User Profile
│   │   ├── page.tsx                # Dashboard: Overview KPIs, Charts, Recent Activity
│   │   ├── transactions/page.tsx   # Transaction CRUD Table, Filters, Search, Modals
│   │   ├── analytics/page.tsx      # In-depth Analytics, Category Breakdown, Flow Trends
│   │   ├── budgets/page.tsx        # Budget vs Spending Progress & Targets
│   │   └── settings/page.tsx       # Profile, Currency Preference, Data Export
│   ├── api/...                     # Backend Route Handlers
│   ├── layout.tsx                  # Root layout, Theme provider, Toast container
│   └── page.tsx                    # Landing page / Redirect to dashboard
├── components/
│   ├── dashboard/                  # MetricCard, TrendChart, CategoryChart, RecentTransactions
│   ├── transactions/               # TransactionDialog, TransactionTable, FilterBar, DeleteModal
│   ├── budgets/                    # BudgetCard, BudgetDialog
│   ├── layout/                     # Sidebar, Header, MobileNav, ThemeToggle
│   └── ui/                         # Button, Input, Modal, Select, Toast, Badge, Skeleton
├── lib/
│   ├── auth.ts                     # JWT sign/verify, password hashing, auth session helper
│   ├── prisma.ts                   # Singleton Prisma Client
│   ├── utils.ts                    # Currency formatting, date helpers, cn helper
│   └── validations.ts              # Zod schemas for transactions, auth, settings
└── types/
    └── index.ts                    # Global TypeScript interfaces
```

---

## 6. Implementation Milestones
1. **Scaffold & Dependencies:** Initialize Next.js with TypeScript, Tailwind CSS, and essential packages.
2. **Database & Auth:** Setup Prisma SQLite, run migrations, create seed script with sample data, implement JWT authentication.
3. **Backend API:** Implement robust, validated route handlers for transactions, analytics, budgets, and exports.
4. **UI Components & Theme:** Build responsive, dark-mode-first Linear/Vercel inspired interface with toasts and modal dialogs.
5. **Dashboard & Feature Integration:** Connect all pages (Overview, Transactions, Analytics, Budgets, Settings & Export).
6. **Testing & End-to-End Verification:** Verify all CRUD operations, filters, exports, responsiveness, and zero lint/type errors.
