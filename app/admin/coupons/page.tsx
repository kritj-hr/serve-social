import { prisma } from "@/lib/database/prisma";
import { CouponsPageClient } from "@/components/admin/CouponsPageClient";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({
    include: {
      _count: { select: { usages: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  return <CouponsPageClient coupons={coupons} />;
}
