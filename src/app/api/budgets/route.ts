import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BudgetSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "មិនមានសិទ្ធិចូលប្រើ" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const now = new Date();
    const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const month = searchParams.get("month") || currentMonthStr;

    // Fetch budgets for this month
    const budgets = await prisma.budget.findMany({
      where: {
        userId: session.userId,
        month,
      },
    });

    // Compute actual spending in each category for this month
    const startOfMonth = new Date(`${month}-01T00:00:00.000Z`);
    const [year, monthNum] = month.split("-");
    const endOfMonth = new Date(parseInt(year), parseInt(monthNum), 0, 23, 59, 59);

    const expenses = await prisma.transaction.findMany({
      where: {
        userId: session.userId,
        type: "EXPENSE",
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    const spentMap: Record<string, number> = {};
    for (const exp of expenses) {
      spentMap[exp.category] = (spentMap[exp.category] || 0) + exp.amount;
    }

    const budgetsWithSpent = budgets.map((b) => ({
      ...b,
      spent: spentMap[b.category] || 0,
    }));

    return NextResponse.json({ budgets: budgetsWithSpent, month });
  } catch (error) {
    console.error("Budgets GET error:", error);
    return NextResponse.json(
      { error: "មិនអាចទាញយកថវិកាបានទេ" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "មិនមានសិទ្ធិចូលប្រើ" }, { status: 401 });
    }

    const body = await req.json();
    const result = BudgetSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "ការផ្ទៀងផ្ទាត់បានបរាជ័យ", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { category, amount, month } = result.data;

    // Upsert budget for category & month
    const budget = await prisma.budget.upsert({
      where: {
        userId_category_month: {
          userId: session.userId,
          category,
          month,
        },
      },
      update: { amount },
      create: {
        userId: session.userId,
        category,
        amount,
        month,
      },
    });

    return NextResponse.json({
      message: "Budget saved successfully",
      budget,
    });
  } catch (error) {
    console.error("Budgets POST error:", error);
    return NextResponse.json(
      { error: "មិនអាចកំណត់ថវិកាបានទេ" },
      { status: 500 }
    );
  }
}
