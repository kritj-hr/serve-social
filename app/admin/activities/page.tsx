import { prisma } from "@/lib/database/prisma";
import { ActivitiesPageClient } from "@/components/admin/ActivitiesPageClient";

export const dynamic = "force-dynamic";

export default async function AdminActivitiesPage() {
  const activities = await prisma.activity.findMany({
    include: {
      _count: {
        select: {
          registrations: true
        }
      }
    },
    orderBy: [{ date: "asc" }, { time: "asc" }]
  });

  return <ActivitiesPageClient activities={activities} />;
}

