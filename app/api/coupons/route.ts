import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const CouponSchema = z.object({
  code: z.string().min(3).max(20),
  title: z.string().min(1),
  description: z.string().min(1),
  discount: z.number().int().min(0),
  discountType: z.enum(["fixed", "percentage"]).default("fixed"),
  minOrder: z.number().int().min(0).default(0),
  maxDiscount: z.number().int().min(0).optional(),
  startDate: z.string().transform((v) => new Date(v)),
  endDate: z.string().transform((v) => new Date(v)),
  totalLimit: z.number().int().min(1).optional(),
  perUserLimit: z.number().int().min(1).default(1),
  active: z.boolean().default(true)
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const active = searchParams.get("active");

  const where: any = {};
  if (active !== null) where.active = active === "true";

  const coupons = await prisma.coupon.findMany({
    where,
    include: {
      _count: { select: { usages: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  return Response.json({ coupons });
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const data = CouponSchema.parse(json);

    const coupon = await prisma.coupon.create({ data });
    return Response.json({ coupon }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "Invalid data", details: error.errors }, { status: 400 });
    }
    console.error("Error creating coupon:", error);
    return Response.json({ error: "Failed to create coupon" }, { status: 500 });
  }
}
