import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Calendar, Clock, Users, CircleDot } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MyBookingsPage() {
  const memberId = cookies().get("memberId")?.value;
  if (!memberId) redirect("/login");

  const [member, courtBookings, activityRegistrations] = await Promise.all([
    prisma.member.findUnique({ where: { id: memberId } }),
    prisma.booking.findMany({
      where: { memberId },
      include: { court: true, coach: true },
      orderBy: [{ date: "desc" }, { startTime: "desc" }]
    }),
    prisma.activityRegistration.findMany({
      where: { memberId },
      include: { activity: true },
      orderBy: { createdAt: "desc" }
    })
  ]);

  if (!member) redirect("/signup");

  const upcomingCourtBookings = courtBookings.filter(
    b => new Date(b.date) >= new Date(new Date().toDateString())
  );
  const pastCourtBookings = courtBookings.filter(
    b => new Date(b.date) < new Date(new Date().toDateString())
  );

  const upcomingActivities = activityRegistrations.filter(
    ar => new Date(ar.activity.date) >= new Date(new Date().toDateString())
  );
  const pastActivities = activityRegistrations.filter(
    ar => new Date(ar.activity.date) < new Date(new Date().toDateString())
  );

  function getStatusDisplay(status: string) {
    switch (status) {
      case 'PENDING':
        return { label: 'Pending Review', color: 'bg-[#2B1F0A] text-[#FBBF24]' };
      case 'PAYMENT_UPLOADED':
        return { label: 'Payment Submitted', color: 'bg-[#2B1F0A] text-[#FBBF24]' };
      case 'CONFIRMED':
        return { label: 'Booking Confirmed', color: 'bg-[#0A2B1F] text-[#34D399]' };
      case 'COMPLETED':
        return { label: 'Completed', color: 'bg-[#252525] text-[#707070]' };
      case 'CANCELLED':
        return { label: 'Cancelled', color: 'bg-[#252525] text-[#707070]' };
      default:
        return { label: status, color: 'bg-[#252525] text-[#707070]' };
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-primary">My Bookings</h1>
        <p className="mt-2 text-sm text-secondary">
          View your court bookings and activity registrations
        </p>
      </div>

      {/* Upcoming Court Bookings */}
      {upcomingCourtBookings.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-primary">Upcoming Bookings</h2>
          <div className="grid gap-6">
            {upcomingCourtBookings.map((booking) => (
              <div key={booking.id} className="w-full rounded-lg bg-card p-6">
                <div className="mb-4 flex items-start justify-between">
                  <h3 className="text-lg font-semibold text-primary">{booking.court.name}</h3>
                  <span className={`px-3 py-1.5 rounded text-xs font-semibold ${getStatusDisplay(booking.status).color}`}>
                    {getStatusDisplay(booking.status).label}
                  </span>
                </div>
                
                <div className="space-y-3 text-sm text-secondary">
                  <div>
                    {booking.date ? new Date(booking.date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    }) : 'No date'} • {booking.startTime}
                  </div>
                  <div>
                    {(Number(booking.duration) || 0)} hour{(Number(booking.duration) || 0) !== 1 ? 's' : ''}
                  </div>
                  {booking.coach && (
                    <div>
                      Coach {booking.coach.name}
                    </div>
                  )}
                </div>
                
                <div className="mt-4 border-t border-[#252525]/40 pt-4">
                  <div className="text-xl font-bold text-primary">
                    ${(Number(booking.totalPrice) || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Activities */}
      {upcomingActivities.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-primary">Upcoming Activities</h2>
          <div className="grid gap-6">
            {upcomingActivities.map((registration) => (
              <div key={registration.id} className="w-full rounded-lg bg-card p-6">
                <div className="mb-4 flex items-start justify-between">
                  <h3 className="text-lg font-semibold text-primary">
                    {registration.activity.title}
                  </h3>
                  <span className="px-3 py-1.5 rounded text-xs font-semibold bg-[#0A2B1F] text-[#34D399]">
                    REGISTERED
                  </span>
                </div>
                
                <div className="space-y-3 text-sm text-secondary">
                  <div>
                    {registration.activity.date ? new Date(registration.activity.date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    }) : 'No date'} • {registration.activity.time}
                  </div>
                  <div>
                    Coach {registration.activity.coach}
                  </div>
                </div>
                
                <div className="mt-4 border-t border-[#252525]/40 pt-4">
                  <div className="text-xl font-bold text-primary">
                    ${registration.activity.price}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Past Bookings */}
      {pastCourtBookings.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-muted">Past Bookings</h2>
          <div className="grid gap-6">
            {pastCourtBookings.map((booking) => (
              <div key={booking.id} className="w-full rounded-lg bg-card p-6 opacity-70">
                <div className="mb-4 flex items-start justify-between">
                  <h3 className="text-lg font-semibold text-secondary">{booking.court.name}</h3>
                  <span className={`px-3 py-1.5 rounded text-xs font-semibold ${getStatusDisplay(booking.status).color}`}>
                    {getStatusDisplay(booking.status).label}
                  </span>
                </div>
                
                <div className="space-y-3 text-sm text-muted">
                  <div>
                    {booking.date ? new Date(booking.date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    }) : 'No date'} • {booking.startTime}
                  </div>
                  <div>
                    {(Number(booking.duration) || 0)} hour{(Number(booking.duration) || 0) !== 1 ? 's' : ''}
                  </div>
                  {booking.coach && (
                    <div>
                      Coach {booking.coach.name}
                    </div>
                  )}
                </div>
                
                <div className="mt-4 border-t border-[#252525]/40 pt-4">
                  <div className="text-xl font-bold text-secondary">
                    ${(Number(booking.totalPrice) || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Past Activities */}
      {pastActivities.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-muted">Past Activities</h2>
          <div className="grid gap-6">
            {pastActivities.map((registration) => (
              <div key={registration.id} className="w-full rounded-lg bg-card p-6 opacity-70">
                <div className="mb-4 flex items-start justify-between">
                  <h3 className="text-lg font-semibold text-secondary">
                    {registration.activity.title}
                  </h3>
                  <span className="px-3 py-1.5 rounded text-xs font-semibold bg-[#252525] text-[#707070]">
                    COMPLETED
                  </span>
                </div>
                
                <div className="space-y-3 text-sm text-muted">
                  <div>
                    {registration.activity.date ? new Date(registration.activity.date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    }) : 'No date'} • {registration.activity.time}
                  </div>
                  <div>
                    Coach {registration.activity.coach}
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-[#252525]">
                  <div className="text-xl font-bold text-[#A0A0A0]">
                    ${registration.activity.price}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {upcomingCourtBookings.length === 0 && upcomingActivities.length === 0 && (
        <div className="py-12 text-center">
          <div className="mb-6 text-sm text-secondary">
            You don't have any upcoming bookings or activities.
          </div>
          <div className="space-y-3">
            <Button asChild className="w-full border-0 bg-[#B22222] text-white hover:bg-[#8B1A1A]">
              <a href="/courts">Book a Court</a>
            </Button>
            <Button
              asChild
              variant="secondary"
              className="w-full border border-[#252525] bg-card text-primary hover:bg-hover"
            >
              <a href="/activities">Join Activities</a>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
