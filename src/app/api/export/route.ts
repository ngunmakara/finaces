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
    const format = searchParams.get("format") || "csv"; // "csv" | "json"

    const transactions = await prisma.transaction.findMany({
      where: { userId: session.userId },
      orderBy: { date: "desc" },
    });

    if (format === "json") {
      const exportData = transactions.map((t) => ({
        id: t.id,
        date: new Date(t.date).toISOString().split("T")[0],
        type: t.type,
        category: t.category,
        description: t.description,
        amount: t.amount,
        notes: t.notes || "",
      }));

      return new NextResponse(JSON.stringify(exportData, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="financeflow-export-${Date.now()}.json"`,
        },
      });
    }

    // Default CSV
    const headers = ["ID", "Date", "Type", "Category", "Description", "Amount", "Notes"];
    const rows = transactions.map((t) => [
      t.id,
      new Date(t.date).toISOString().split("T")[0],
      t.type,
      `"${t.category.replace(/"/g, '""')}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      t.amount.toFixed(2),
      `"${(t.notes || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="financeflow-export-${Date.now()}.csv"`,
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "មិនអាចនាំចេញទិន្នន័យបានទេ" },
      { status: 500 }
    );
  }
}
