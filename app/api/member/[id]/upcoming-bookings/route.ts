import { prisma } from "@/lib/database/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const bookings = await prisma.booking.findMany({
      where: { memberId: params.id },
      include: { court: true, coach: true },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      take: 3
    });

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("Error fetching upcoming bookings:", error);
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}
