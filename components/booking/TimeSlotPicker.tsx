import * as React from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { hhmmToMinutes, minutesToHHMM, overlaps } from "@/lib/utils/time";

type Blocked = { start: number; duration: number };

function buildSlots({
  startHour = 8,
  endHour = 20,
  interval = 30
}: {
  startHour?: number;
  endHour?: number;
  interval?: number;
}) {
  const start = startHour * 60;
  const end = endHour * 60;
  const slots: string[] = [];
  for (let m = start; m <= end - interval; m += interval) slots.push(minutesToHHMM(m));
  return slots;
}

export function TimeSlotPicker({
  blocked,
  duration,
  value,
  onSelect
}: {
  blocked: Blocked[];
  duration: number;
  value?: string;
  onSelect: (hhmm: string) => void;
}) {
  const [error, setError] = React.useState<string | null>(null);
  
  const slots = buildSlots({});
  const intervalMinutes = 30;
  const dayStart = 8 * 60;
  const dayEnd = 20 * 60;
  const selectedStartMinutes = value ? hhmmToMinutes(value) : null;

  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-secondary">
        <Clock className="h-4 w-4 text-[#B22222]" />
        Select time
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
        {slots.map((s) => {
          const start = hhmmToMinutes(s);
          const end = start + duration;

          const isOverlapping = blocked.some((b) => overlaps(start, duration, b.start, b.duration));
          // Disable only if this start time is within an existing booking
          const disabled =
            end > dayEnd ||
            blocked.some((b) => {
              const bookingEnd = b.start + b.duration;
              const ourEnd = start + duration;
              // Check if our start time is within existing booking time
              return (start >= b.start && start < bookingEnd) || 
                     (ourEnd > b.start && ourEnd <= bookingEnd);
            });

          const partOfSelectedRange =
            selectedStartMinutes !== null &&
            start >= selectedStartMinutes &&
            start < selectedStartMinutes + duration;

          const selected = selectedStartMinutes !== null && start === selectedStartMinutes;

          const handleSelect = (time: string) => {
            const start = hhmmToMinutes(time);
            const end = start + duration;
            
            // Check overlap again inside the handler
            const hasOverlap = blocked.some((b) => overlaps(start, duration, b.start, b.duration));
            
            if (end > dayEnd) {
              setError("เวลานี้เกินเวลาทำการ (20:00)");
              setTimeout(() => setError(null), 3000);
              return;
            }
            
            if (hasOverlap) {
              setError("เวลานี้ทับกับการจองอื่น กรุณาเลือกเวลาอื่น");
              setTimeout(() => setError(null), 3000);
              return;
            }
            
            setError(null);
            onSelect(time);
          };

          return (
            <button
              key={s}
              type="button"
              disabled={disabled}
              onClick={() => handleSelect(s)}
              title={isOverlapping ? "เวลานี้ไม่ว่าง - ทับกับการจองอื่น" : end > dayEnd ? "เวลานี้เกินเวลาทำการ" : ""}
              className={cn(
                "h-11 rounded-full border text-sm font-semibold transition-colors",
                disabled
                  ? "border-[#252525] bg-dark text-muted"
                  : selected
                    ? "border-0 bg-[#B22222] text-[#F5F5F5] hover:bg-[#8B1A1A]"
                    : partOfSelectedRange
                      ? "border-0 bg-[#B22222]/60 text-[#F5F5F5]"
                      : "border-slate-300 bg-card text-primary hover:bg-hover"
              )}
            >
              {s}
            </button>
          );
        })}
      </div>
      
      {error && (
        <div className="mt-3 rounded-lg border border-[#B22222]/30 bg-[#B22222]/10 p-3 text-sm text-[#B22222]">
          {error}
        </div>
      )}
    </div>
  );
}

