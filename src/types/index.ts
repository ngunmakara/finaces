export type TransactionType = "INCOME" | "EXPENSE";

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  category: string;
  date: string | Date;
  description: string;
  notes?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  amount: number;
  month: string;
  spent?: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  currency: string;
  createdAt: string | Date;
}

export interface AnalyticsSummary {
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
  transactionCount: number;
  monthOverMonth: {
    incomeChange: number;
    expenseChange: number;
    savingsChange: number;
  };
}

export interface CategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
  color?: string;
}

export interface MonthlyTrend {
  month: string; // e.g. "Jan", "Feb"
  income: number;
  expenses: number;
  net: number;
}
