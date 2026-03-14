import Image from "next/image";
import { MapPin, Timer, Wrench } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { CourtDTO } from "@/lib/state/bookingStore";

export function CourtCard({
  court,
  selected,
  onSelect
}: {
  court: CourtDTO;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const disabled = court.status !== "AVAILABLE";
  const interactive = !!onSelect;
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl bg-[#1A1A1A] transition-colors",
        selected ? "ring-2 ring-[#B22222]/50" : interactive ? "hover:bg-[#252525]" : "",
        disabled && "opacity-60"
      )}
    >
      {/* Maintenance banner overlay */}
      {disabled && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-center bg-black/60 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-[#F5F5F5]">
          <Wrench className="mr-1.5 h-3.5 w-3.5" />
          Currently under maintenance
        </div>
      )}

      <div className={cn("block w-full", interactive && !disabled && "cursor-pointer")}>
        {interactive ? (
          <button
            type="button"
            onClick={onSelect}
            disabled={disabled}
            className="block w-full text-left"
          >
            <CardBody court={court} disabled={disabled} />
          </button>
        ) : (
          <CardBody court={court} disabled={disabled} />
        )}
      </div>
    </div>
  );
}

function CardBody({ court, disabled }: { court: CourtDTO; disabled: boolean }) {
  return (
    <>
      <div className="relative h-32 w-full overflow-hidden rounded-t-xl bg-[#0A0A0A]">
        <Image
          src={
            court.image ||
            "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?auto=format&fit=crop&w=1200&q=60"
          }
          alt={court.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 50vw, 25vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/0" />
        <div className="absolute bottom-2 left-2">
          <div className="rounded bg-[#B22222] px-2 py-1 text-xs font-semibold text-[#F5F5F5]">
            {court.type}
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="text-sm font-semibold text-[#F5F5F5] line-clamp-1">{court.name}</div>
            <div className="mt-2 flex items-center gap-3 text-xs text-[#A0A0A0]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" /> Court
              </span>
              <span className="inline-flex items-center gap-1">
                <Timer className="h-3 w-3" /> / hour
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-[#F5F5F5]">${court.pricePerHour}</div>
          </div>
        </div>
      </div>
    </>
  );
}

