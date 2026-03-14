import { prisma } from "@/lib/database/prisma";
import { CoachesPageClient } from "@/components/admin/CoachesPageClient";

export const dynamic = "force-dynamic";

export default async function AdminCoachesPage() {
  const coaches = await prisma.coach.findMany({ 
    orderBy: { createdAt: "desc" }
  });

  return <CoachesPageClient coaches={coaches} />;
}

