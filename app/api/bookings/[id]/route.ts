import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const BookingUpdateSchema = z.object({
  status: z.enum(["PENDING", "PAYMENT_UPLOADED", "APPROVED", "REJECTED"]).optional(),
  paymentSlipUrl: z.string().optional(),
  paymentUploadedAt: z.string().optional()
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const json = await req.json();
  const data = BookingUpdateSchema.parse(json);
  const { paymentUploadedAt, ...rest } = data;
  const booking = await prisma.booking.update({
    where: { id: params.id },
    data: {
      ...rest,
      ...(paymentUploadedAt
        ? { paymentUploadedAt: new Date(paymentUploadedAt) }
        : {})
    },
    include: { member: true, court: true, coach: true }
  });
  return Response.json({ booking });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  await prisma.booking.delete({ where: { id: params.id } });
  return new Response(null, { status: 204 });
}

