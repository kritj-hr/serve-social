import { type CourtDTO } from "@/lib/state/bookingStore";
import { cn } from "@/lib/utils/cn";
import { Wrench } from "lucide-react";

type CourtLayoutMapProps = {
  courts: CourtDTO[];
  selectedId?: string;
  onSelect?: (court: CourtDTO) => void;
};

export function CourtLayoutMap({ courts, selectedId, onSelect }: CourtLayoutMapProps) {
  if (!courts.length) return null;

  // Lay out courts over a shared virtual "image" (top-down club layout).
  // IMPORTANT: assumes `courts` is already ordered the same way as the detail list below.
  const orderedCourts = courts;
  // For a 6-court club image (2 columns x 3 rows)
  const cols = 2;
  const rows = Math.ceil(orderedCourts.length / cols);

  const renderCourtCell = (court: CourtDTO, index: number) => {
    const isSelected = selectedId === court.id;
    const isMaintenance = court.status === "MAINTENANCE";
    const clickable = !isMaintenance && !!onSelect;

    const row = Math.floor(index / cols);
    const col = index % cols;
    const slotWidth = 100 / cols;
    const slotHeight = 100 / rows;

    return (
      <button
        key={court.id}
        type="button"
        disabled={!clickable}
        onClick={() => clickable && onSelect?.(court)}
        className={cn(
          "absolute flex items-center justify-center rounded-2xl border-2 border-transparent transition-colors",
          clickable && "hover:border-white/60 hover:shadow-[0_0_0_2px_rgba(255,255,255,0.3)]",
          isSelected && "border-[#4ade80] shadow-[0_0_0_3px_rgba(74,222,128,0.6)]",
          isMaintenance && "cursor-not-allowed opacity-60"
        )}
        style={{
          left: `${col * slotWidth + slotWidth / 2}%`,
          top: `${row * slotHeight + slotHeight / 2}%`,
          width: `${slotWidth - 8}%`,
          height: `${slotHeight - 8}%`,
          transform: "translate(-50%, -50%)"
        }}
      >
        {/* mini court drawn inside the shared layout */}
        <div
          className={cn(
            "relative h-[65%] w-[70%] rounded-md bg-[#d9734f]",
            isMaintenance && "bg-slate-600"
          )}
        >
          {/* outer court rectangle */}
          <div className="absolute inset-[3px] border border-white/80" />
          {/* centre service line */}
          <div className="absolute left-1/2 top-[3px] h-[calc(100%-6px)] w-px -translate-x-1/2 bg-white/80" />
          {/* net (shadowed strip) */}
          <div className="absolute inset-x-[3px] top-1/2 h-[2px] -translate-y-1/2 bg-white/80/90" />
          {/* inner baselines */}
          <div className="absolute inset-x-[10px] top-[9px] h-px bg-white/75" />
          <div className="absolute inset-x-[10px] bottom-[9px] h-px bg-white/75" />
          {/* singles sidelines */}
          <div className="absolute top-[9px] bottom-[9px] left-[20%] w-px bg-white/75" />
          <div className="absolute top-[9px] bottom-[9px] right-[20%] w-px bg-white/75" />
        </div>

        {/* visible court number badge (centered) */}
        <span className="pointer-events-none absolute left-1/2 top-1/2 inline-flex h-6 min-w-[22px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 px-2 text-[11px] font-semibold text-white">
          {index + 1}
        </span>

        {/* only used for accessibility; visual court name hidden */}
        <span className="sr-only">{court.name}</span>

        {isMaintenance && (
          <span className="pointer-events-none absolute inset-x-4 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-black/80 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white">
            <Wrench className="mr-1 h-3 w-3" />
            Under maintenance
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="space-y-3">
      <div className="text-sm font-semibold text-slate-900 dark:text-primary">
        Tap a court on the layout
      </div>
      <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-slate-900">
        {/* Complex layout frame: outer boundary + fences between courts */}
        <div className="pointer-events-none absolute inset-3 rounded-[1.75rem] border border-slate-500/80" />
        {/* vertical fence between left/right blocks */}
        <div className="pointer-events-none absolute inset-y-4 left-1/2 w-px -translate-x-1/2 bg-slate-600/70" />
        {/* horizontal fences between rows (for up to 3 rows) */}
        <div className="pointer-events-none absolute inset-x-4 top-1/3 h-px bg-slate-600/70" />
        <div className="pointer-events-none absolute inset-x-4 bottom-1/3 h-px bg-slate-600/70" />

        {/* Courts themselves are drawn by the overlay buttons above */}
        {orderedCourts.map((court, index) => renderCourtCell(court, index))}
      </div>
    </div>
  );
}

