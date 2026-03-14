import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/database/prisma";
import { Button } from "@/components/ui/Button";
import { CoachCard } from "@/components/cards/CoachCard";

export const dynamic = "force-dynamic";

export default async function CoachesPage() {
  const coaches = await prisma.coach.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-2xl font-semibold text-slate-900">Coaches</div>
          <div className="mt-1 text-sm text-slate-600">Choose to add a coach during booking.</div>
        </div>
        <Button asChild variant="secondary" className="hidden sm:inline-flex">
          <Link href="/booking">
            Start booking <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      {coaches.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white/70 p-6 text-sm text-slate-700">
          No coaches yet. Add some from the admin dashboard under <span className="font-semibold">Coaches</span>.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coaches.map((c) => (
            <CoachCard
              key={c.id}
              coach={{
                id: c.id,
                name: c.name,
                photo: c.photo,
                specialty: c.specialty,
                pricePerHour: c.pricePerHour,
                active: c.active
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

