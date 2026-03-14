import { prisma } from "@/lib/database/prisma";
import { BookingsManager } from "@/components/admin/BookingsManager";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const [bookings, courts] = await Promise.all([
    prisma.booking.findMany({
      include: { member: true, court: true, coach: true },
      orderBy: [{ date: "desc" }, { startTime: "asc" }],
      take: 200
    }),
    prisma.court.findMany({ select: { id: true, name: true }, orderBy: { createdAt: "desc" } })
  ]);

  const initial = bookings.map((b) => ({
    id: b.id,
    date: b.date.toISOString().slice(0, 10),
    startTime: b.startTime,
    duration: b.duration,
    status: b.status,
    totalAmount: b.totalAmount ?? b.totalPrice,
    paymentSlipUrl: b.paymentSlipUrl,
    member: { name: b.member.name, phone: b.member.phone, email: b.member.email ?? null },
    court: { name: b.court.name },
    coach: b.coach ? { name: b.coach.name } : null
  }));

  return (
    <div className="space-y-6">
      <div>
        <div className="text-2xl font-semibold text-[#F5F5F5]">Bookings</div>
        <div className="mt-2 text-sm text-[#A0A0A0]">
          Filter by date/court, approve or reject bookings.
        </div>
      </div>
      <BookingsManager initial={initial} courts={courts} />
    </div>
  );
}

