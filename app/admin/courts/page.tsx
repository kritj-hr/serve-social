import { prisma } from "@/lib/database/prisma";
import { CourtsPageClient } from "@/components/admin/CourtsPageClient";

export const dynamic = "force-dynamic";

export default async function AdminCourtsPage() {
  const courts = await prisma.court.findMany({
    orderBy: { name: "asc" }
  });

  return <CourtsPageClient courts={courts} />;
}
