import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { Button } from "@/components/ui/Button";
import { CourtCard } from "@/components/cards/CourtCard";

export const dynamic = "force-dynamic";

export default async function CourtsPage() {
  const memberId = cookies().get("memberId")?.value;
  if (!memberId) redirect("/login");

  const courts = await prisma.court.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-8">
      <div>
        <div className="text-2xl font-semibold text-primary">Courts</div>
        <div className="mt-2 text-sm text-secondary">
          View all available tennis courts
        </div>
      </div>

      <Button 
        asChild 
        className="w-full border-0 bg-[#B22222] font-semibold text-white hover:bg-[#8B1A1A]"
      >
        <a href="/booking">Start Booking</a>
      </Button>

      {courts.length === 0 ? (
        <div className="rounded-lg bg-card p-8 text-sm text-secondary">
          No courts yet. Add some from the admin dashboard under{" "}
          <span className="font-semibold text-[#F5F5F5]">Courts</span>.
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-5">
          {courts.map((c) => (
            <div key={c.id} className="w-full">
              <CourtCard
                court={{
                  id: c.id,
                  name: c.name,
                  image: c.image,
                  type: c.type,
                  pricePerHour: c.pricePerHour,
                  status: c.status as "AVAILABLE" | "MAINTENANCE"
                }}
                selected={false}
                onSelect={undefined}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

