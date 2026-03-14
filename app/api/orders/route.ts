import { prisma } from "@/lib/database/prisma";
import { getSession } from "@/lib/auth";
import { z } from "zod";

const OrderItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().min(1),
  price: z.number().int().min(0)
});

const CreateOrderSchema = z.object({
  items: z.array(OrderItemSchema).min(1),
  couponCodes: z.array(z.string()).optional()
});

export async function GET(req: Request) {
  try {
    const session = getSession();
    if (!session?.member) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orders = await prisma.order.findMany({
      where: { memberId: session.member.id },
      include: {
        orderItems: { include: { product: true } },
        coupons: { include: { coupon: true } }
      },
      orderBy: { createdAt: "desc" }
    });

    return Response.json({ orders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return Response.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = getSession();
    if (!session?.member) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json();
    const { items, couponCodes = [] } = CreateOrderSchema.parse(json);

    // Calculate total
    let totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Validate and apply coupons
    const appliedCoupons = [];
    let totalDiscount = 0;

    for (const code of couponCodes) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: code.toUpperCase() },
        include: {
          _count: { select: { usages: true } },
          usages: { where: { memberId: session.member.id } }
        }
      });

      if (!coupon || !coupon.active) continue;

      const now = new Date();
      if (now < coupon.startDate || now > coupon.endDate) continue;
      if (coupon.totalLimit && coupon._count.usages >= coupon.totalLimit) continue;
      if (coupon.usages.length >= coupon.perUserLimit) continue;
      if (totalAmount < coupon.minOrder) continue;

      let discount = coupon.discount;
      if (coupon.discountType === "percentage") {
        discount = Math.round((totalAmount * coupon.discount) / 100);
        if (coupon.maxDiscount && discount > coupon.maxDiscount) {
          discount = coupon.maxDiscount;
        }
      }

      appliedCoupons.push({
        couponId: coupon.id,
        discount: Math.min(discount, totalAmount - totalDiscount)
      });
      totalDiscount += Math.min(discount, totalAmount - totalDiscount);
    }

    const finalAmount = totalAmount - totalDiscount;

    // Create order
    const order = await prisma.order.create({
      data: {
        memberId: session.member.id,
        totalAmount: finalAmount,
        orderItems: {
          create: items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price
          }))
        },
        coupons: {
          create: appliedCoupons.map(ac => ({
            couponId: ac.couponId,
            discountApplied: ac.discount
          }))
        }
      },
      include: {
        orderItems: { include: { product: true } },
        coupons: { include: { coupon: true } }
      }
    });

    // Record coupon usages
    for (const ac of appliedCoupons) {
      await prisma.couponUsage.create({
        data: {
          couponId: ac.couponId,
          memberId: session.member.id,
          orderId: order.id
        }
      });
    }

    // Update product stock
    for (const item of items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } }
      });
    }

    return Response.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json({ error: "Invalid data", details: error.errors }, { status: 400 });
    }
    console.error("Error creating order:", error);
    return Response.json({ error: "Failed to create order" }, { status: 500 });
  }
}
