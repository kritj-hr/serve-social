import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const MemberUpdateSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phone: z.string().min(6),
  email: z.string().email().optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
  points: z.number().optional()
});

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const member = await prisma.member.findUnique({
    where: { id: params.id }
  });

  if (!member) {
    return Response.json({ error: "Member not found" }, { status: 404 });
  }

  return Response.json({ member });
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const json = await req.json();
    const data = MemberUpdateSchema.parse(json);

    const member = await prisma.member.findUnique({
      where: { id: params.id }
    });

    if (!member) {
      return Response.json({ error: "Member not found" }, { status: 404 });
    }

    const updatedMember = await prisma.member.update({
      where: { id: params.id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        email: data.email,
        points: data.points
      }
    });

    return Response.json({ member: updatedMember });
  } catch (error) {
    console.error("Error updating member:", error);
    if (error instanceof z.ZodError) {
      return Response.json({ error: "Invalid data", details: error.errors }, { status: 400 });
    }
    return Response.json({ error: "Failed to update member" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const member = await prisma.member.findUnique({
      where: { id: params.id }
    });

    if (!member) {
      return Response.json({ error: "Member not found" }, { status: 404 });
    }

    // Delete all related records first (cascade delete)
    await prisma.$transaction([
      prisma.booking.deleteMany({ where: { memberId: params.id } }),
      prisma.activityRegistration.deleteMany({ where: { memberId: params.id } }),
      prisma.rewardRedemption.deleteMany({ where: { memberId: params.id } }),
      prisma.member.delete({ where: { id: params.id } })
    ]);

    return Response.json({ success: true });
  } catch (error) {
    console.error("Error deleting member:", error);
    return Response.json({ error: "Failed to delete member" }, { status: 500 });
  }
}
