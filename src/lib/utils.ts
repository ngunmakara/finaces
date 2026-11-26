import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  CAD: "CA$",
  AUD: "A$",
  INR: "₹",
};

export function formatCurrency(amount: number, currencyCode = "USD"): string {
  const symbol = CURRENCY_SYMBOLS[currencyCode] || "$";
  const formatted = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount < 0 ? "-" : ""}${symbol}${formatted}`;
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString("km-KH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatMonth(yearMonth: string): string {
  const [year, month] = yearMonth.split("-");
  const d = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
  return d.toLocaleDateString("km-KH", { month: "long", year: "numeric" });
}

export const DEFAULT_CATEGORIES = {
  EXPENSE: [
    "Housing & Rent",
    "Food & Groceries",
    "Dining Out",
    "Transportation",
    "Utilities & Bills",
    "Entertainment",
    "Health & Fitness",
    "Shopping & Personal",
    "Education",
    "Travel",
    "Other Expense",
  ],
  INCOME: [
    "Primary Salary",
    "Freelance / Client Work",
    "Investments & Dividends",
    "Business Revenue",
    "Rental Income",
    "Side Project",
    "Gift / Bonus",
    "Other Income",
  ],
};

export const CATEGORY_COLORS: Record<string, string> = {
  "Housing & Rent": "#6366f1",
  "Food & Groceries": "#f59e0b",
  "Dining Out": "#ec4899",
  Transportation: "#3b82f6",
  "Utilities & Bills": "#10b981",
  Entertainment: "#8b5cf6",
  "Health & Fitness": "#06b6d4",
  "Shopping & Personal": "#f43f5e",
  Education: "#14b8a6",
  Travel: "#eab308",
  "Other Expense": "#64748b",
  "Primary Salary": "#10b981",
  "Freelance / Client Work": "#3b82f6",
  "Investments & Dividends": "#8b5cf6",
  "Business Revenue": "#6366f1",
  "Rental Income": "#06b6d4",
  "Side Project": "#f59e0b",
  "Gift / Bonus": "#ec4899",
  "Other Income": "#64748b",
};
