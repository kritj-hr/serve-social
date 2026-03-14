import { prisma } from "@/lib/database/prisma";
import { parseDateOnly } from "@/lib/utils/date";
import { hhmmToMinutes } from "@/lib/utils/time";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const dateStr = searchParams.get("date");
  const courtId = searchParams.get("courtId");
  const coachId = searchParams.get("coachId");

  if (!dateStr || !courtId) {
    return Response.json({ error: "date and courtId are required" }, { status: 400 });
  }

  const date = parseDateOnly(dateStr);
  if (Number.isNaN(date.getTime())) return Response.json({ error: "Invalid date" }, { status: 400 });

  const bookings = await prisma.booking.findMany({
    where: {
      date,
      status: { in: ["PENDING", "PAYMENT_UPLOADED", "APPROVED"] },
      OR: [
        { courtId },
        ...(coachId ? [{ coachId }] : [])
      ]
    }
  });

  const blocked = bookings
    .map((b: { startTime: string; duration: number }) => ({
      start: hhmmToMinutes(b.startTime),
      duration: b.duration
    }))
    .filter((x: { start: number; duration: number }) => Number.isFinite(x.start));

  return Response.json({ blocked });
}

