import { prisma } from "@/lib/database/prisma";
import { RewardsPageClient } from "@/components/admin/RewardsPageClient";

export const dynamic = "force-dynamic";

export default async function AdminRewardsPage() {
  const rewards = await prisma.reward.findMany({
    orderBy: { pointsRequired: "asc" }
  });

  return <RewardsPageClient rewards={rewards} />;
}

