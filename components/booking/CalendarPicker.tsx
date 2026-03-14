 "use client";

import * as React from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Modal } from "@/components/ui/Modal";

function toISO(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];

export function CalendarPicker({
  value,
  onChange
}: {
  value?: string;
  onChange: (v: string) => void;
}) {
  const initial = value ? new Date(value) : new Date();
  const [open, setOpen] = React.useState(false);
  const [monthDate, setMonthDate] = React.useState(
    new Date(initial.getFullYear(), initial.getMonth(), 1)
  );

  const selectedISO = value || toISO(initial);

  const month = monthDate.getMonth();
  const year = monthDate.getFullYear();
  const firstDay = new Date(year, month, 1).getDay(); // 0–6
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<{ day?: number; iso?: string }> = [];
  for (let i = 0; i < firstDay; i++) cells.push({});
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = toISO(new Date(year, month, d));
    cells.push({ day: d, iso });
  }

  function handleSelect(iso: string) {
    onChange(iso);
    setOpen(false);
  }

  function nextMonth(delta: number) {
    setMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  }

  const display = value
    ? new Date(value).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric"
      })
    : "Select a date";

  return (
    <>
      <label className="block">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-secondary">
          <Calendar className="h-4 w-4 text-[#B22222]" />
          Select date
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-12 w-full items-center justify-between rounded-xl border border-slate-700 bg-card px-4 text-sm text-primary shadow-sm hover:bg-hover"
        >
          <span>{display}</span>
          <Calendar className="h-4 w-4 text-muted" />
        </button>
      </label>

      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Choose a date"
        size="sm"
      >
        <div className="space-y-4">
          {/* Month header */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => nextMonth(-1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-700 hover:bg-hover"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="text-sm font-semibold text-primary">
              {MONTHS[month]} {year}
            </div>
            <button
              type="button"
              onClick={() => nextMonth(1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-700 hover:bg-hover"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekdays */}
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium uppercase text-muted">
            {WEEKDAYS.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return <div key={idx} />;
              }
              const selected = cell.iso === selectedISO;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => handleSelect(cell.iso!)}
                  className={cn(
                    "h-9 w-9 rounded-full text-sm font-medium transition-colors",
                    selected
                      ? "bg-[#B22222] text-white"
                      : "text-primary hover:bg-hover"
                  )}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
        </div>
      </Modal>
    </>
  );
}


