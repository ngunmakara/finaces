const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const DB_DIR = path.join(__dirname);
const DB_FILE = path.join(DB_DIR, "financeflow-db.json");

function generateId(prefix = "c") {
  return `${prefix}_${Math.random().toString(36).substring(2, 10)}${Date.now().toString(36)}`;
}

async function seed() {
  console.log("Seeding FinanceFlow database...");

  const passwordHash = await bcrypt.hash("password123", 10);
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const demoUserId = generateId("usr");
  const demoUser = {
    id: demoUserId,
    email: "demo@financeflow.com",
    name: "Alex Rivers",
    passwordHash,
    currency: "USD",
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  const getDate = (monthOffset, day) => {
    return new Date(currentYear, currentMonth - monthOffset, day, 12, 0, 0).toISOString();
  };

  const transactionsData = [
    // Current Month
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "INCOME",
      amount: 6250.0,
      category: "Primary Salary",
      description: "Acme Corp Monthly Base Salary",
      date: getDate(0, 1),
      notes: "Direct deposit net payment",
      createdAt: getDate(0, 1),
      updatedAt: getDate(0, 1),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "INCOME",
      amount: 1400.0,
      category: "Freelance / Client Work",
      description: "UI/UX Redesign for FinTech App",
      date: getDate(0, 10),
      notes: "Milestone 1 delivered",
      createdAt: getDate(0, 10),
      updatedAt: getDate(0, 10),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 1850.0,
      category: "Housing & Rent",
      description: "Monthly Luxury Apartment Rent",
      date: getDate(0, 2),
      notes: null,
      createdAt: getDate(0, 2),
      updatedAt: getDate(0, 2),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 145.2,
      category: "Food & Groceries",
      description: "Weekly Groceries - Whole Foods",
      date: getDate(0, 3),
      notes: null,
      createdAt: getDate(0, 3),
      updatedAt: getDate(0, 3),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 42.5,
      category: "Dining Out",
      description: "Dinner & Cocktails with team",
      date: getDate(0, 5),
      notes: null,
      createdAt: getDate(0, 5),
      updatedAt: getDate(0, 5),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 85.0,
      category: "Transportation",
      description: "Metro card & Uber rides",
      date: getDate(0, 6),
      notes: null,
      createdAt: getDate(0, 6),
      updatedAt: getDate(0, 6),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 120.0,
      category: "Utilities & Bills",
      description: "Gigabit Fiber Internet & Power",
      date: getDate(0, 8),
      notes: null,
      createdAt: getDate(0, 8),
      updatedAt: getDate(0, 8),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 89.99,
      category: "Health & Fitness",
      description: "Equinox Gym Monthly Pass",
      date: getDate(0, 9),
      notes: null,
      createdAt: getDate(0, 9),
      updatedAt: getDate(0, 9),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 210.45,
      category: "Food & Groceries",
      description: "Costco Bulk Pantry Restock",
      date: getDate(0, 12),
      notes: null,
      createdAt: getDate(0, 12),
      updatedAt: getDate(0, 12),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 65.0,
      category: "Entertainment",
      description: "Concert tickets & Spotify sub",
      date: getDate(0, 14),
      notes: null,
      createdAt: getDate(0, 14),
      updatedAt: getDate(0, 14),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 199.0,
      category: "Shopping & Personal",
      description: "Ergonomic Desk Accessories",
      date: getDate(0, 16),
      notes: null,
      createdAt: getDate(0, 16),
      updatedAt: getDate(0, 16),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "INCOME",
      amount: 320.0,
      category: "Investments & Dividends",
      description: "Vanguard Total Index Dividend",
      date: getDate(0, 18),
      notes: null,
      createdAt: getDate(0, 18),
      updatedAt: getDate(0, 18),
    },

    // Month 1 (Last Month)
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "INCOME",
      amount: 6250.0,
      category: "Primary Salary",
      description: "Acme Corp Monthly Base Salary",
      date: getDate(1, 1),
      notes: null,
      createdAt: getDate(1, 1),
      updatedAt: getDate(1, 1),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "INCOME",
      amount: 2200.0,
      category: "Freelance / Client Work",
      description: "Mobile Design Sprint Milestone 2",
      date: getDate(1, 15),
      notes: null,
      createdAt: getDate(1, 15),
      updatedAt: getDate(1, 15),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 1850.0,
      category: "Housing & Rent",
      description: "Monthly Luxury Apartment Rent",
      date: getDate(1, 2),
      notes: null,
      createdAt: getDate(1, 2),
      updatedAt: getDate(1, 2),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 380.0,
      category: "Food & Groceries",
      description: "Supermarket & Artisan Market",
      date: getDate(1, 7),
      notes: null,
      createdAt: getDate(1, 7),
      updatedAt: getDate(1, 7),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 160.0,
      category: "Dining Out",
      description: "Weekend Celebratory Dinner",
      date: getDate(1, 14),
      notes: null,
      createdAt: getDate(1, 14),
      updatedAt: getDate(1, 14),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 135.0,
      category: "Utilities & Bills",
      description: "Electric, Water & Heating",
      date: getDate(1, 19),
      notes: null,
      createdAt: getDate(1, 19),
      updatedAt: getDate(1, 19),
    },

    // Month 2 (Two Months Ago)
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "INCOME",
      amount: 6250.0,
      category: "Primary Salary",
      description: "Acme Corp Monthly Base Salary",
      date: getDate(2, 1),
      notes: null,
      createdAt: getDate(2, 1),
      updatedAt: getDate(2, 1),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 1850.0,
      category: "Housing & Rent",
      description: "Monthly Luxury Apartment Rent",
      date: getDate(2, 2),
      notes: null,
      createdAt: getDate(2, 2),
      updatedAt: getDate(2, 2),
    },
    {
      id: generateId("tx"),
      userId: demoUserId,
      type: "EXPENSE",
      amount: 420.0,
      category: "Food & Groceries",
      description: "Monthly Grocery Shopping",
      date: getDate(2, 10),
      notes: null,
      createdAt: getDate(2, 10),
      updatedAt: getDate(2, 10),
    },
  ];

  const currentMonthStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`;
  const budgetsData = [
    {
      id: generateId("bdg"),
      userId: demoUserId,
      category: "Housing & Rent",
      amount: 1900,
      month: currentMonthStr,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: generateId("bdg"),
      userId: demoUserId,
      category: "Food & Groceries",
      amount: 550,
      month: currentMonthStr,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: generateId("bdg"),
      userId: demoUserId,
      category: "Dining Out",
      amount: 250,
      month: currentMonthStr,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: generateId("bdg"),
      userId: demoUserId,
      category: "Transportation",
      amount: 150,
      month: currentMonthStr,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: generateId("bdg"),
      userId: demoUserId,
      category: "Utilities & Bills",
      amount: 200,
      month: currentMonthStr,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: generateId("bdg"),
      userId: demoUserId,
      category: "Entertainment",
      amount: 150,
      month: currentMonthStr,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: generateId("bdg"),
      userId: demoUserId,
      category: "Shopping & Personal",
      amount: 300,
      month: currentMonthStr,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
  ];

  const db = {
    users: [demoUser],
    transactions: transactionsData,
    budgets: budgetsData,
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  console.log(`Successfully seeded database at ${DB_FILE}`);
  console.log(`Demo Account: ${demoUser.email} / password123`);
  console.log(`Seeded ${transactionsData.length} transactions and ${budgetsData.length} budgets.`);
}

seed().catch(console.error);
