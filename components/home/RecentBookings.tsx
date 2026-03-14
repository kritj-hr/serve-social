export default function RecentBookings({ bookings }: { bookings: any[] }) {
  return (
    <div className="rounded-lg bg-card p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#707070]/30">
          <div className="h-3 w-3 rounded-full bg-[#707070]" />
        </div>
        <h3 className="text-lg font-semibold text-primary">Recent Bookings</h3>
      </div>
      
      <div className="space-y-4">
        {bookings.length === 0 ? (
          <div className="py-4 text-sm text-secondary">No booking history.</div>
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
                <span className="inline-flex px-3 py-1.5 text-xs font-semibold rounded bg-[#252525] text-[#707070]">
                  Completed
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
