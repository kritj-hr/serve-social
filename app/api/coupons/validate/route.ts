import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const ValidateSchema = z.object({
  code: z.string().min(3),
  memberId: z.string(),
  orderAmount: z.number().int().min(0).optional()
});

// POST /api/coupons/validate - Validate and check if coupon can be used
export async function POST(req: Request) {
  try {
    const json = await req.json();
    const { code, memberId, orderAmount = 0 } = ValidateSchema.parse(json);

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
      include: {
        _count: { select: { usages: true } },
        usages: { where: { memberId } }
      }
    });

    if (!coupon) {
      return Response.json({ valid: false, error: "Coupon not found" }, { status: 404 });
    }

    if (!coupon.active) {
      return Response.json({ valid: false, error: "Coupon is inactive" }, { status: 400 });
    }

    const now = new Date();
    if (now < coupon.startDate) {
      return Response.json({ valid: false, error: "Coupon not yet valid" }, { status: 400 });
    }
    if (now > coupon.endDate) {
      return Response.json({ valid: false, error: "Coupon expired" }, { status: 400 });
    }

    if (coupon.totalLimit && coupon._count.usages >= coupon.totalLimit) {
      return Response.json({ valid: false, error: "Coupon usage limit reached" }, { status: 400 });
    }

    if (coupon.usages.length >= coupon.perUserLimit) {
      return Response.json({ valid: false, error: "You have already used this coupon" }, { status: 400 });
    }

    if (orderAmount < coupon.minOrder) {
      return Response.json({ 
        valid: false, 
        error: `Minimum order amount is ${coupon.minOrder}` 
      }, { status: 400 });
    }

    // Calculate discount
    let discount = coupon.discount;
    if (coupon.discountType === "percentage") {
      discount = Math.round((orderAmount * coupon.discount) / 100);
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    }

    return Response.json({
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        title: coupon.title,
        description: coupon.description,
        discount: discount,
        discountType: coupon.discountType
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "Invalid data", details: error.errors }, { status: 400 });
    }
    console.error("Error validating coupon:", error);
    return Response.json({ error: "Failed to validate coupon" }, { status: 500 });
  }
}
