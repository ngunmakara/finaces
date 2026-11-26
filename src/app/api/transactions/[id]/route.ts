import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TransactionSchema } from "@/lib/validations";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "មិនមានសិទ្ធិចូលប្រើ" }, { status: 401 });
    }

    const { id } = params;

    const existing = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== session.userId) {
      return NextResponse.json({ error: "រកមិនឃើញប្រតិបត្តិការ" }, { status: 404 });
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

    const updated = await prisma.transaction.update({
      where: { id },
      data: {
        type,
        amount,
        category,
        date: new Date(date),
        description,
        notes: notes || null,
      },
    });

    return NextResponse.json({
      message: "Transaction updated successfully",
      transaction: updated,
    });
  } catch (error) {
    console.error("Update transaction error:", error);
    return NextResponse.json(
      { error: "មិនអាចធ្វើបច្ចុប្បន្នភាពប្រតិបត្តិការបានទេ" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "មិនមានសិទ្ធិចូលប្រើ" }, { status: 401 });
    }

    const { id } = params;

    const existing = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== session.userId) {
      return NextResponse.json({ error: "រកមិនឃើញប្រតិបត្តិការ" }, { status: 404 });
    }

    await prisma.transaction.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Transaction deleted successfully" });
  } catch (error) {
    console.error("Delete transaction error:", error);
    return NextResponse.json(
      { error: "មិនអាចលុបប្រតិបត្តិការបានទេ" },
      { status: 500 }
    );
  }
}
