import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SettingsSchema } from "@/lib/validations";

export async function PUT(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "មិនមានសិទ្ធិចូលប្រើ" }, { status: 401 });
    }

    const body = await req.json();
    const result = SettingsSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "ការផ្ទៀងផ្ទាត់បានបរាជ័យ", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, currency } = result.data;

    const updatedUser = await prisma.user.update({
      where: { id: session.userId },
      data: { name, currency },
      select: {
        id: true,
        email: true,
        name: true,
        currency: true,
      },
    });

    return NextResponse.json({
      message: "Settings updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Settings update error:", error);
    return NextResponse.json(
      { error: "មិនអាចធ្វើបច្ចុប្បន្នភាពការកំណត់បានទេ" },
      { status: 500 }
    );
  }
}
