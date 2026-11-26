import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TransactionSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "មិនមានសិទ្ធិចូលប្រើ" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const type = searchParams.get("type"); // "INCOME" | "EXPENSE" | null
    const category = searchParams.get("category");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const sortBy = searchParams.get("sortBy") || "date"; // "date" | "amount"
    const order = searchParams.get("order") === "asc" ? "asc" : "desc";

    const where: any = {
      userId: session.userId,
    };

    if (type && (type === "INCOME" || type === "EXPENSE")) {
      where.type = type;
    }

    if (category && category !== "ALL") {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { description: { contains: search } },
        { category: { contains: search } },
        { notes: { contains: search } },
      ];
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const orderBy: any = {};
    if (sortBy === "amount") {
      orderBy.amount = order;
    } else {
      orderBy.date = order;
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy,
    });

    return NextResponse.json({ transactions });
  } catch (error) {
    console.error("Fetch transactions error:", error);
    return NextResponse.json(
      { error: "មិនអាចទាញយកប្រតិបត្តិការបានទេ" },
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
    const result = TransactionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "ការផ្ទៀងផ្ទាត់បានបរាជ័យ", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { type, amount, category, date, description, notes } = result.data;

    const transaction = await prisma.transaction.create({
      data: {
        userId: session.userId,
        type,
        amount,
        category,
        date: new Date(date),
        description,
        notes: notes || null,
      },
    });

    return NextResponse.json(
      { message: "Transaction created successfully", transaction },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create transaction error:", error);
    return NextResponse.json(
      { error: "មិនអាចបង្កើតប្រតិបត្តិការបានទេ" },
      { status: 500 }
    );
  }
}
