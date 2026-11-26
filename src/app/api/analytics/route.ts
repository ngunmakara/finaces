import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "មិនមានសិទ្ធិចូលប្រើ" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month"); // optional "YYYY-MM"

    // Fetch all user transactions
    const allTransactions = await prisma.transaction.findMany({
      where: { userId: session.userId },
      orderBy: { date: "asc" },
    });

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonthNum = now.getMonth(); // 0-based

    // Filter for target month metrics or overall
    const targetTransactions = month
      ? allTransactions.filter((tx) => {
          const d = new Date(tx.date);
          const y = d.getFullYear();
          const m = String(d.getMonth() + 1).padStart(2, "0");
          return `${y}-${m}` === month;
        })
      : allTransactions;

    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryExpenseMap: Record<string, number> = {};
    const categoryIncomeMap: Record<string, number> = {};

    for (const tx of targetTransactions) {
      if (tx.type === "INCOME") {
        totalIncome += tx.amount;
        categoryIncomeMap[tx.category] =
          (categoryIncomeMap[tx.category] || 0) + tx.amount;
      } else {
        totalExpenses += tx.amount;
        categoryExpenseMap[tx.category] =
          (categoryExpenseMap[tx.category] || 0) + tx.amount;
      }
    }

    const netSavings = totalIncome - totalExpenses;
    const savingsRate =
      totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

    // Category breakdown with percentages
    const categoryExpenses = Object.entries(categoryExpenseMap)
      .map(([category, amount]) => ({
        category,
        amount: Math.round(amount * 100) / 100,
        percentage:
          totalExpenses > 0
            ? Math.round((amount / totalExpenses) * 1000) / 10
            : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    // Monthly trends for the last 6 months
    const monthlyMap: Record<
      string,
      { month: string; income: number; expenses: number; net: number }
    > = {};

    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonthNum - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-US", { month: "short" });
      monthlyMap[key] = { month: label, income: 0, expenses: 0, net: 0 };
    }

    for (const tx of allTransactions) {
      const d = new Date(tx.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyMap[key]) {
        if (tx.type === "INCOME") {
          monthlyMap[key].income += tx.amount;
        } else {
          monthlyMap[key].expenses += tx.amount;
        }
        monthlyMap[key].net = monthlyMap[key].income - monthlyMap[key].expenses;
      }
    }

    const monthlyTrends = Object.values(monthlyMap);

    return NextResponse.json({
      summary: {
        totalIncome,
        totalExpenses,
        netSavings,
        savingsRate,
        transactionCount: targetTransactions.length,
      },
      categoryExpenses,
      monthlyTrends,
    });
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json(
      { error: "មិនអាចបង្កើតការវិភាគបានទេ" },
      { status: 500 }
    );
  }
}
