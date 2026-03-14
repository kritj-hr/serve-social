import Image from "next/image";
import { Award, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { CoachDTO } from "@/lib/state/bookingStore";

export function CoachCard({
  coach,
  selected,
  onSelect
}: {
  coach: CoachDTO;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const disabled = !coach.active;
  const interactive = !!onSelect;
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg bg-[#1A1A1A] transition-colors",
        selected ? "ring-2 ring-[#B22222]/50" : interactive ? "hover:bg-[#252525]" : "",
        disabled && "opacity-60"
      )}
    >
      <div className={cn("block w-full", interactive && !disabled && "cursor-pointer")}>
        {interactive ? (
          <button
            type="button"
            onClick={onSelect}
            disabled={disabled}
            className="block w-full text-left"
          >
            <CardBody coach={coach} disabled={disabled} />
          </button>
        ) : (
          <CardBody coach={coach} disabled={disabled} />
        )}
      </div>
    </div>
  );
}

function CardBody({ coach, disabled }: { coach: CoachDTO; disabled: boolean }) {
  return (
    <>
      <div className="relative h-36 w-full bg-[#0A0A0A]">
        <Image
          src={
            coach.photo ||
            "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=1200&q=60"
          }
          alt={coach.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/0" />
        <div className="absolute bottom-3 left-3">
          <div className="rounded bg-[#B22222] px-2 py-1 text-xs font-semibold text-[#F5F5F5]">
            {coach.specialty}
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-[#F5F5F5]">{coach.name}</div>
            <div className="mt-2 flex items-center gap-2 text-xs text-[#A0A0A0]">
              <span className="inline-flex items-center gap-1">
                <Award className="h-3.5 w-3.5" /> Pro coach
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center gap-1 text-sm font-semibold text-[#F5F5F5]">
              <DollarSign className="h-4 w-4" />
              {coach.pricePerHour}
            </div>
            <div className="text-xs text-[#A0A0A0]">per hour</div>
          </div>
        </div>
        {disabled ? (
          <div className="mt-3 text-xs font-semibold text-[#707070]">Currently unavailable</div>
        ) : null}
      </div>
    </>
  );
}

