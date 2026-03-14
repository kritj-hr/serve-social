"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { CourtCard } from "@/components/cards/CourtCard";
import { CoachCard } from "@/components/cards/CoachCard";
import { CalendarPicker } from "@/components/booking/CalendarPicker";
import { TimeSlotPicker } from "@/components/booking/TimeSlotPicker";
import { BookingSummaryCard } from "@/components/booking/BookingSummaryCard";
import { useBookingStore } from "@/lib/state/bookingStore";
import { CourtLayoutMap } from "@/components/booking/CourtLayoutMap";

function money(n: number) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);
}

export function BookingWizard({
  courts,
  coaches
}: {
  courts: Array<{
    id: string;
    name: string;
    image: string | null;
    type: string;
    pricePerHour: number;
    status: "AVAILABLE" | "MAINTENANCE";
  }>;
  coaches: Array<{
    id: string;
    name: string;
    photo: string | null;
    specialty: string;
    pricePerHour: number;
    active: boolean;
  }>;
}) {
  const router = useRouter();
  const {
    step,
    court,
    wantsCoach,
    coach,
    date,
    startTime,
    duration,
    back,
    next,
    goTo,
    selectCourt,
    setWantsCoach,
    selectCoach,
    setDate,
    setStartTime,
    setDuration,
    reset
  } = useBookingStore();

  const [blocked, setBlocked] = React.useState<Array<{ start: number; duration: number }>>([]);
  const [loadingAvailability, setLoadingAvailability] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [confirmedId, setConfirmedId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Ensure courts are ordered consistently for both the visual layout and the cards below
  const orderedCourts = React.useMemo(
    () => [...courts].sort((a, b) => a.name.localeCompare(b.name)),
    [courts]
  );

  React.useEffect(() => {
    async function loadAvailability() {
      if (!date || !court) return;
      setLoadingAvailability(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          date,
          courtId: court.id,
          ...(coach ? { coachId: coach.id } : {})
        });
        const res = await fetch(`/api/availability?${params.toString()}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Failed to load availability");
        setBlocked(json.blocked || []);
      } catch (e) {
        setBlocked([]);
        setError(e instanceof Error ? e.message : "Failed to load availability");
      } finally {
        setLoadingAvailability(false);
      }
    }
    loadAvailability();
  }, [date, court?.id, coach?.id]);

  const hours = duration / 60;
  const courtPrice = court ? Math.round((Number(court.pricePerHour) || 0) * hours) : 0;
  const coachPrice = coach ? Math.round((Number(coach.pricePerHour) || 0) * hours) : 0;
  const totalPrice = courtPrice + coachPrice;

  async function confirm() {
    if (!court || !date || !startTime) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          courtId: court.id,
          coachId: coach?.id,
          date,
          startTime,
          duration
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Booking failed");
      const id = json.booking?.id || "pending";
      setConfirmedId(id);
      router.push(`/booking/payment/${encodeURIComponent(id)}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  }

  const canContinue =
    (step === 0 && !!court) ||
    (step === 1 && typeof wantsCoach === "boolean") ||
    (step === 2 && (!!coach || wantsCoach === false)) ||
    (step === 3 && !!date && !!startTime);

  return (
    <div className="space-y-6 pb-32">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-2xl font-semibold text-primary">Booking wizard</div>
          <div className="mt-2 text-sm text-secondary">
            Step {step + 1} of 4
          </div>
        </div>
        <Button 
          variant="ghost" 
          onClick={() => reset()} 
          className="text-[#B22222] hover:text-[#8B1A1A] hover:bg-[#B22222]/10"
        >
          Start over
        </Button>
      </div>

      {error ? (
        <div className="rounded-lg border border-[#B22222]/30 bg-[#B22222]/10 p-4 text-sm text-[#B22222]">
          {error}
        </div>
      ) : null}

      {step === 0 ? (
        <div className="space-y-4">
          <div className="text-base font-semibold text-primary">Select court</div>

          {/* Visual layout map */}
          <CourtLayoutMap
            courts={orderedCourts}
            selectedId={court?.id}
            onSelect={(c) => selectCourt(c)}
          />

          {/* Detail cards */}
          <div className="grid grid-cols-2 gap-4">
            {orderedCourts.map((c) => (
              <CourtCard
                key={c.id}
                court={c}
                selected={court?.id === c.id}
                onSelect={() => selectCourt(c)}
              />
            ))}
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="rounded-lg bg-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-6 w-6 rounded-full bg-[#B22222]/20 flex items-center justify-center">
              <div className="h-3 w-3 rounded-full bg-[#B22222]" />
            </div>
            <h3 className="text-lg font-semibold text-primary">Coach decision</h3>
          </div>
          
          <div className="space-y-5">
            <div className="text-sm text-secondary">
              Would you like to book a professional coach for this session?
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Button
                variant={wantsCoach === false ? "primary" : "secondary"}
                size="lg"
                onClick={() => {
                  setWantsCoach(false);
                  selectCoach(undefined);
                }}
                className={wantsCoach === false 
                  ? "bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0" 
                  : "bg-[#252525] hover:bg-[#333333] text-[#F5F5F5] border-0"
                }
              >
                No coach
              </Button>
              <Button
                variant={wantsCoach === true ? "primary" : "secondary"}
                size="lg"
                onClick={() => setWantsCoach(true)}
                className={wantsCoach === true 
                  ? "bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0" 
                  : "bg-[#252525] hover:bg-[#333333] text-[#F5F5F5] border-0"
                }
              >
                Yes, I want a coach
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        wantsCoach ? (
          <div className="space-y-4">
            <div className="text-base font-semibold text-primary">Select coach</div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {coaches.map((c) => (
                <CoachCard
                  key={c.id}
                  coach={c}
                  selected={coach?.id === c.id}
                  onSelect={() => selectCoach(c)}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-lg bg-card p-6">
            <div className="text-sm text-secondary">No coach selected. Continue to scheduling.</div>
          </div>
        )
      ) : null}

      {step === 3 ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-lg bg-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-6 w-6 rounded-full bg-[#B22222]/20 flex items-center justify-center">
                <div className="h-3 w-3 rounded-full bg-[#B22222]" />
            </div>
            <h3 className="text-lg font-semibold text-primary">Select date & time</h3>
            </div>
            
            <div className="space-y-6">
              <CalendarPicker value={date} onChange={(v) => setDate(v)} />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-2 text-sm font-semibold text-secondary">Duration</div>
                  <div className="inline-flex items-center gap-3 rounded-full border border-[#252525] bg-dark px-3 py-2">
                    <button
                      type="button"
                      onClick={() => setDuration(Math.max(60, duration - 30))}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-600 text-lg font-semibold text-primary hover:bg-hover"
                    >
                      −
                    </button>
                    <div className="min-w-[72px] text-center text-sm font-semibold text-primary">
                      {duration} min
                    </div>
                    <button
                      type="button"
                      onClick={() => setDuration(Math.min(180, duration + 30))}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-600 text-lg font-semibold text-primary hover:bg-hover"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="rounded-lg border border-[#252525] bg-dark p-4">
                  <div className="text-xs font-semibold text-muted">Estimated total</div>
                  <div className="mt-1 text-xl font-semibold text-primary">{money(totalPrice)}</div>
                  <div className="mt-1 text-xs text-secondary">
                    Court {money(courtPrice)} {coach ? `+ Coach ${money(coachPrice)}` : ""}
                  </div>
                </div>
              </div>

              {date ? (
                loadingAvailability ? (
                  <div className="flex items-center gap-2 text-sm text-secondary">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading availability…
                  </div>
                ) : (
                  <TimeSlotPicker
                    blocked={blocked}
                    duration={duration}
                    value={startTime}
                    onSelect={(v) => setStartTime(v)}
                  />
                )
              ) : (
                <div className="text-sm text-muted">Pick a date to see available time slots.</div>
              )}
            </div>
          </div>

          {court && date && startTime ? (
            <BookingSummaryCard
              court={court}
              coach={coach}
              date={date}
              startTime={startTime}
              duration={duration}
              totalPrice={totalPrice}
            />
          ) : (
            <div className="rounded-lg bg-card p-6">
              <div className="text-sm text-secondary">
                Your booking summary will appear here once you select a time.
              </div>
            </div>
          )}
        </div>
      ) : null}

      {step === 4 && court && date && startTime ? (
        <BookingSummaryCard
          court={court}
          coach={coach}
          date={date}
          startTime={startTime}
          duration={duration}
          totalPrice={totalPrice}
        />
      ) : null}

      <div className="fixed bottom-24 left-4 right-4 z-50">
        <div className="mx-auto max-w-md rounded-lg border border-[#252525] bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <Button 
              variant="secondary" 
              onClick={() => back()} 
              disabled={step === 0 || submitting}
              className="border-0 bg-dark hover:bg-hover text-primary"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>

            {step < 4 ? (
              <Button
                onClick={() => {
                  if (step === 1 && wantsCoach === false) {
                    next();
                    next();
                    return;
                  }
                  next();
                }}
                disabled={!canContinue || submitting}
                className="bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0 font-semibold"
              >
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={() => confirm()}
                disabled={submitting || !court || !date || !startTime}
                className="bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0 font-semibold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Submitting…
                  </>
                ) : (
                  "Submit booking"
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

