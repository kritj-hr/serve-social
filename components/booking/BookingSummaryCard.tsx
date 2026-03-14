import type { CoachDTO, CourtDTO } from "@/lib/state/bookingStore";

function money(n: number) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);
}

export function BookingSummaryCard({
  court,
  coach,
  date,
  startTime,
  duration,
  totalPrice
}: {
  court: CourtDTO;
  coach?: CoachDTO;
  date: string;
  startTime: string;
  duration: number;
  totalPrice: number;
}) {
  return (
    <div className="rounded-lg border border-[#252525] bg-card p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="h-6 w-6 rounded-full bg-[#B22222]/20 flex items-center justify-center">
          <div className="h-3 w-3 rounded-full bg-[#B22222]" />
        </div>
        <h3 className="text-lg font-semibold text-primary">Booking summary</h3>
      </div>
      
      <div className="space-y-4">
        <Row label="Court" value={court.name} />
        <Row label="Coach" value={coach ? coach.name : "No coach"} />
        <Row label="Date" value={date} />
        <Row label="Time" value={`${startTime} (${duration} min)`} />
        <div className="h-px bg-[#252525]" />
        <Row label="Total" value={money(totalPrice)} strong />
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  strong
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="text-sm text-secondary">{label}</div>
      <div className={strong ? "text-sm font-semibold text-primary" : "text-sm text-primary"}>
        {value}
      </div>
    </div>
  );
}

