import { prisma } from "@/lib/database/prisma";
import { getSession } from "@/lib/auth";

// GET /api/member/coupons - Get coupons available for member
export async function GET(req: Request) {
  try {
    const session = getSession();
    if (!session?.member) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();

    // Get all active coupons that haven't expired
    const coupons = await prisma.coupon.findMany({
      where: {
        active: true,
        startDate: { lte: now },
        endDate: { gte: now }
      },
      include: {
        _count: { select: { usages: true } },
        usages: {
          where: { memberId: session.member.id },
          select: { id: true, usedAt: true, orderId: true }
        }
      },
      orderBy: { endDate: "asc" }
    });

    // Filter coupons that haven't reached total limit and member hasn't exceeded per-user limit
    const availableCoupons = coupons.filter(coupon => {
      const totalUsed = coupon._count.usages;
      const memberUsed = coupon.usages.length;
      
      const underTotalLimit = !coupon.totalLimit || totalUsed < coupon.totalLimit;
      const underPerUserLimit = memberUsed < coupon.perUserLimit;
      
      return underTotalLimit && underPerUserLimit;
    });

    return Response.json({ 
      coupons: availableCoupons.map(c => ({
        id: c.id,
        code: c.code,
        title: c.title,
        description: c.description,
        discount: c.discount,
        discountType: c.discountType,
        minOrder: c.minOrder,
        maxDiscount: c.maxDiscount,
        endDate: c.endDate,
        totalLimit: c.totalLimit,
        usedCount: c._count.usages,
        myUsageCount: c.usages.length,
        perUserLimit: c.perUserLimit
      }))
    });
  } catch (error) {
    console.error("Error fetching member coupons:", error);
    return Response.json({ error: "Failed to fetch coupons" }, { status: 500 });
  }
}
