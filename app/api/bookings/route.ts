import { cookies } from "next/headers";
import { prisma } from "@/lib/database/prisma";
import { parseDateOnly } from "@/lib/utils/date";
import { hhmmToMinutes, overlaps } from "@/lib/utils/time";
import { z } from "zod";

const BookingCreateSchema = z.object({
  courtId: z.string().min(1),
  coachId: z.string().min(1).optional(),
  date: z.string().min(8), // ISO date or datetime
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  duration: z.number().int().min(30).max(240)
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const courtId = searchParams.get("courtId");

  const where: any = {};
  if (date) {
    const d = parseDateOnly(date);
    if (!Number.isNaN(d.getTime())) where.date = d;
  }
  if (courtId) where.courtId = courtId;

  const bookings = await prisma.booking.findMany({
    where,
    include: { member: true, court: true, coach: true },
    orderBy: [{ date: "desc" }, { startTime: "asc" }]
  });

  return Response.json({ bookings });
}

export async function POST(req: Request) {
  const cookieStore = cookies();
  const memberId = cookieStore.get("memberId")?.value;
  if (!memberId) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  const json = await req.json();
  const data = BookingCreateSchema.parse(json);

  const date = parseDateOnly(data.date);
  if (Number.isNaN(date.getTime())) {
    return Response.json({ error: "Invalid date" }, { status: 400 });
  }

  const court = await prisma.court.findUnique({ where: { id: data.courtId } });
  if (!court) return Response.json({ error: "Court not found" }, { status: 404 });
  if (court.status !== "AVAILABLE") {
    return Response.json({ error: "Court unavailable" }, { status: 409 });
  }

  const coach = data.coachId
    ? await prisma.coach.findUnique({ where: { id: data.coachId } })
    : null;
  if (data.coachId && !coach) return Response.json({ error: "Coach not found" }, { status: 404 });
  if (coach && !coach.active) return Response.json({ error: "Coach inactive" }, { status: 409 });

  const startMin = hhmmToMinutes(data.startTime);
  if (!Number.isFinite(startMin)) return Response.json({ error: "Invalid start time" }, { status: 400 });

  const existingCourtBookings = await prisma.booking.findMany({
    where: {
      courtId: data.courtId,
      date,
      status: { in: ["PENDING", "APPROVED", "PAID"] }
    }
  });

  const courtConflict = existingCourtBookings.some((b) => {
    const bStart = hhmmToMinutes(b.startTime);
    if (!Number.isFinite(bStart)) return false;
    return overlaps(startMin, data.duration, bStart, b.duration);
  });

  if (courtConflict) {
    return Response.json({ error: "Court already booked for that time" }, { status: 409 });
  }

  if (data.coachId) {
    const existingCoachBookings = await prisma.booking.findMany({
      where: {
        coachId: data.coachId,
        date,
        status: { in: ["PENDING", "APPROVED", "PAID"] }
      }
    });

    const coachConflict = existingCoachBookings.some((b) => {
      const bStart = hhmmToMinutes(b.startTime);
      if (!Number.isFinite(bStart)) return false;
      return overlaps(startMin, data.duration, bStart, b.duration);
    });

    if (coachConflict) {
      return Response.json({ error: "Coach already booked for that time" }, { status: 409 });
    }
  }

  const hours = data.duration / 60;
  const courtPrice = Math.round(court.pricePerHour * hours);
  const coachPrice = coach ? Math.round(coach.pricePerHour * hours) : 0;
  const totalPrice = courtPrice + coachPrice;

  const booking = await prisma.booking.create({
    data: {
      memberId,
      courtId: data.courtId,
      coachId: data.coachId ?? null,
      date,
      startTime: data.startTime,
      duration: data.duration,
      status: "PENDING",
      totalPrice,
      totalAmount: totalPrice
    },
    include: { member: true, court: true, coach: true }
  });

  await prisma.member.update({
    where: { id: memberId },
    data: { points: { increment: 10 } }
  });

  return Response.json({ booking }, { status: 201 });
}

