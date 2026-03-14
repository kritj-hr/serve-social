import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { PaymentSection } from "@/components/booking/PaymentSection";

export default async function PaymentPage({ params }: { params: { id: string } }) {
  const memberId = cookies().get("memberId")?.value;
  if (!memberId) {
    redirect("/login");
  }

  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: { court: true, coach: true }
  });

  if (!booking) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 text-sm text-slate-700">
        Booking not found.
      </div>
    );
  }

  return (
    <PaymentSection
      bookingId={booking.id}
      court={{
        name: booking.court.name,
        type: booking.court.type,
        pricePerHour: booking.court.pricePerHour
      }}
      coach={
        booking.coach
          ? { name: booking.coach.name, pricePerHour: booking.coach.pricePerHour }
          : null
      }
      date={booking.date.toISOString().slice(0, 10)}
      startTime={booking.startTime}
      duration={booking.duration}
      totalAmount={booking.totalAmount ?? booking.totalPrice}
    />
  );
}


