import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const CouponUpdateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  discount: z.number().int().min(0).optional(),
  discountType: z.enum(["fixed", "percentage"]).optional(),
  minOrder: z.number().int().min(0).optional(),
  maxDiscount: z.number().int().min(0).optional().or(z.literal(null)),
  startDate: z.string().transform((v) => new Date(v)).optional(),
  endDate: z.string().transform((v) => new Date(v)).optional(),
  totalLimit: z.number().int().min(1).optional().or(z.literal(null)),
  perUserLimit: z.number().int().min(1).optional(),
  active: z.boolean().optional()
});

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const coupon = await prisma.coupon.findUnique({
    where: { id: params.id },
    include: { _count: { select: { usages: true } } }
  });
  if (!coupon) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ coupon });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const json = await req.json();
    const data = CouponUpdateSchema.parse(json);
    const coupon = await prisma.coupon.update({ where: { id: params.id }, data });
    return Response.json({ coupon });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "Invalid data", details: error.errors }, { status: 400 });
    }
    return Response.json({ error: "Failed to update coupon" }, { status: 500 });
  }
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    // Delete related records first
    await prisma.couponUsage.deleteMany({ where: { couponId: params.id } });
    await prisma.orderCoupon.deleteMany({ where: { couponId: params.id } });
    await prisma.coupon.delete({ where: { id: params.id } });
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting coupon:", error);
    return Response.json({ error: "Failed to delete coupon" }, { status: 500 });
  }
}
