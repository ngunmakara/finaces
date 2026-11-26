import fs from "fs";
import path from "path";

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  category: string;
  date: string;
  description: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetRecord {
  id: string;
  userId: string;
  category: string;
  amount: number;
  month: string;
  createdAt: string;
  updatedAt: string;
}

interface DatabaseSchema {
  users: UserRecord[];
  transactions: TransactionRecord[];
  budgets: BudgetRecord[];
}

const DB_DIR = path.join(process.cwd(), "prisma");
const DB_FILE = path.join(DB_DIR, "financeflow-db.json");

function generateId(prefix = "c"): string {
  return `${prefix}_${Math.random().toString(36).substring(2, 10)}${Date.now().toString(36)}`;
}

class LocalDatabase {
  private data: DatabaseSchema;

  constructor() {
    this.data = { users: [], transactions: [], budgets: [] };
    this.load();
  }

  private load() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, "utf-8");
        this.data = JSON.parse(raw);
      } else {
        this.save();
      }
    } catch (e) {
      console.error("Local database read error:", e);
      this.data = { users: [], transactions: [], budgets: [] };
    }
  }

  private save() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (e) {
      console.error("Local database save error:", e);
    }
  }

  // --- USER REPOSITORY ---
  readonly user = {
    findUnique: async ({
      where,
      select,
    }: {
      where: { id?: string; email?: string };
      select?: Record<string, boolean>;
    }): Promise<any> => {
      this.load();
      const user = this.data.users.find(
        (u) =>
          (where.id && u.id === where.id) ||
          (where.email && u.email.toLowerCase() === where.email.toLowerCase())
      );
      if (!user) return null;
      if (select) {
        const res: Record<string, any> = {};
        for (const k of Object.keys(select)) {
          if (select[k]) res[k] = (user as any)[k];
        }
        return res;
      }
      return { ...user };
    },

    create: async ({
      data,
    }: {
      data: {
        email: string;
        name: string;
        passwordHash: string;
        currency?: string;
      };
    }): Promise<UserRecord> => {
      this.load();
      const now = new Date().toISOString();
      const newUser: UserRecord = {
        id: generateId("usr"),
        email: data.email.toLowerCase(),
        name: data.name,
        passwordHash: data.passwordHash,
        currency: data.currency || "USD",
        createdAt: now,
        updatedAt: now,
      };
      this.data.users.push(newUser);
      this.save();
      return { ...newUser };
    },

    update: async ({
      where,
      data,
      select,
    }: {
      where: { id: string };
      data: { name?: string; currency?: string };
      select?: Record<string, boolean>;
    }): Promise<any> => {
      this.load();
      const user = this.data.users.find((u) => u.id === where.id);
      if (!user) throw new Error("User not found");
      if (data.name !== undefined) user.name = data.name;
      if (data.currency !== undefined) user.currency = data.currency;
      user.updatedAt = new Date().toISOString();
      this.save();

      if (select) {
        const res: Record<string, any> = {};
        for (const k of Object.keys(select)) {
          if (select[k]) res[k] = (user as any)[k];
        }
        return res;
      }
      return { ...user };
    },

    deleteMany: async () => {
      this.load();
      this.data.users = [];
      this.save();
      return { count: 0 };
    },
  };

  // --- TRANSACTION REPOSITORY ---
  readonly transaction = {
    findMany: async ({
      where,
      orderBy,
    }: {
      where?: any;
      orderBy?: any;
    } = {}): Promise<TransactionRecord[]> => {
      this.load();
      let results = [...this.data.transactions];

      if (where) {
        if (where.userId) {
          results = results.filter((t) => t.userId === where.userId);
        }
        if (where.type) {
          results = results.filter((t) => t.type === where.type);
        }
        if (where.category && where.category !== "ALL") {
          results = results.filter((t) => t.category === where.category);
        }
        if (where.date) {
          if (where.date.gte) {
            const gte = new Date(where.date.gte).getTime();
            results = results.filter((t) => new Date(t.date).getTime() >= gte);
          }
          if (where.date.lte) {
            const lte = new Date(where.date.lte).getTime();
            results = results.filter((t) => new Date(t.date).getTime() <= lte);
          }
        }
        if (where.OR && Array.isArray(where.OR)) {
          results = results.filter((t) => {
            return where.OR.some((cond: any) => {
              if (cond.description?.contains) {
                return t.description
                  .toLowerCase()
                  .includes(cond.description.contains.toLowerCase());
              }
              if (cond.category?.contains) {
                return t.category
                  .toLowerCase()
                  .includes(cond.category.contains.toLowerCase());
              }
              if (cond.notes?.contains && t.notes) {
                return t.notes
                  .toLowerCase()
                  .includes(cond.notes.contains.toLowerCase());
              }
              return false;
            });
          });
        }
      }

      if (orderBy) {
        if (orderBy.amount) {
          results.sort((a, b) =>
            orderBy.amount === "asc" ? a.amount - b.amount : b.amount - a.amount
          );
        } else if (orderBy.date) {
          results.sort((a, b) => {
            const da = new Date(a.date).getTime();
            const db = new Date(b.date).getTime();
            return orderBy.date === "asc" ? da - db : db - da;
          });
        }
      } else {
        results.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
      }

      return results.map((t) => ({ ...t, date: new Date(t.date) as any }));
    },

    findUnique: async ({
      where,
    }: {
      where: { id: string };
    }): Promise<TransactionRecord | null> => {
      this.load();
      const tx = this.data.transactions.find((t) => t.id === where.id);
      if (!tx) return null;
      return { ...tx, date: new Date(tx.date) as any };
    },

    create: async ({
      data,
    }: {
      data: {
        userId: string;
        type: "INCOME" | "EXPENSE";
        amount: number;
        category: string;
        date: Date | string;
        description: string;
        notes?: string | null;
      };
    }): Promise<TransactionRecord> => {
      this.load();
      const now = new Date().toISOString();
      const dateStr =
        data.date instanceof Date ? data.date.toISOString() : new Date(data.date).toISOString();
      const newTx: TransactionRecord = {
        id: generateId("tx"),
        userId: data.userId,
        type: data.type,
        amount: data.amount,
        category: data.category,
        date: dateStr,
        description: data.description,
        notes: data.notes || null,
        createdAt: now,
        updatedAt: now,
      };
      this.data.transactions.push(newTx);
      this.save();
      return { ...newTx, date: new Date(newTx.date) as any };
    },

    update: async ({
      where,
      data,
    }: {
      where: { id: string };
      data: any;
    }): Promise<TransactionRecord> => {
      this.load();
      const tx = this.data.transactions.find((t) => t.id === where.id);
      if (!tx) throw new Error("Transaction not found");
      if (data.type !== undefined) tx.type = data.type;
      if (data.amount !== undefined) tx.amount = data.amount;
      if (data.category !== undefined) tx.category = data.category;
      if (data.date !== undefined) {
        tx.date =
          data.date instanceof Date ? data.date.toISOString() : new Date(data.date).toISOString();
      }
      if (data.description !== undefined) tx.description = data.description;
      if (data.notes !== undefined) tx.notes = data.notes;
      tx.updatedAt = new Date().toISOString();
      this.save();
      return { ...tx, date: new Date(tx.date) as any };
    },

    delete: async ({ where }: { where: { id: string } }) => {
      this.load();
      this.data.transactions = this.data.transactions.filter(
        (t) => t.id !== where.id
      );
      this.save();
      return { count: 1 };
    },

    deleteMany: async () => {
      this.load();
      this.data.transactions = [];
      this.save();
      return { count: 0 };
    },
  };

  // --- BUDGET REPOSITORY ---
  readonly budget = {
    findMany: async ({ where }: { where?: any } = {}): Promise<BudgetRecord[]> => {
      this.load();
      let results = [...this.data.budgets];
      if (where) {
        if (where.userId) {
          results = results.filter((b) => b.userId === where.userId);
        }
        if (where.month) {
          results = results.filter((b) => b.month === where.month);
        }
      }
      return results.map((b) => ({ ...b }));
    },

    upsert: async ({
      where,
      update,
      create,
    }: {
      where: {
        userId_category_month: {
          userId: string;
          category: string;
          month: string;
        };
      };
      update: { amount: number };
      create: {
        userId: string;
        category: string;
        amount: number;
        month: string;
      };
    }): Promise<BudgetRecord> => {
      this.load();
      const { userId, category, month } = where.userId_category_month;
      const existing = this.data.budgets.find(
        (b) =>
          b.userId === userId && b.category === category && b.month === month
      );

      const now = new Date().toISOString();
      if (existing) {
        existing.amount = update.amount;
        existing.updatedAt = now;
        this.save();
        return { ...existing };
      } else {
        const newBudget: BudgetRecord = {
          id: generateId("bdg"),
          userId: create.userId,
          category: create.category,
          amount: create.amount,
          month: create.month,
          createdAt: now,
          updatedAt: now,
        };
        this.data.budgets.push(newBudget);
        this.save();
        return { ...newBudget };
      }
    },

    deleteMany: async () => {
      this.load();
      this.data.budgets = [];
      this.save();
      return { count: 0 };
    },
  };

  async $disconnect() {
    this.save();
  }
}

const globalForDb = globalThis as unknown as {
  prisma: LocalDatabase | undefined;
};

export const prisma = globalForDb.prisma ?? new LocalDatabase();

if (process.env.NODE_ENV !== "production") globalForDb.prisma = prisma;
