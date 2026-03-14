export default function UpcomingBookings({ bookings }: { bookings: any[] }) {
  return (
    <div className="rounded-lg bg-card p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B22222]/20">
          <div className="h-3 w-3 rounded-full bg-[#B22222]" />
        </div>
        <h3 className="text-lg font-semibold text-primary">Upcoming Bookings</h3>
      </div>
      
      <div className="space-y-4">
        {bookings.length === 0 ? (
          <div className="py-4 text-sm text-secondary">No upcoming bookings.</div>
        ) : (
          bookings.map((booking: any) => (
            <div
              key={booking.id}
              className="flex items-center justify-between gap-4 border-b border-slate-200 py-4 last:border-0 dark:border-[#252525]"
            >
              <div>
                <div className="text-base font-semibold text-primary">{booking.court.name}</div>
                <div className="mt-1 text-sm text-secondary">
                  {booking.date ? new Date(booking.date).toLocaleDateString() : "-"} • {booking.startTime}
                </div>
              </div>
              <div className="text-right">
                <span className={`inline-flex px-3 py-1.5 text-xs font-semibold rounded ${
                  booking.status === 'CONFIRMED' 
                    ? 'bg-[#0A2B1F] text-[#34D399]' 
                    : 'bg-[#2B1F0A] text-[#FBBF24]'
                }`}>
                  {booking.status === 'CONFIRMED' ? 'Confirmed' : 'Pending'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
