import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const RewardUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  pointsRequired: z.number().int().min(1).optional(),
  image: z.string().url().optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
  active: z.boolean().optional()
});

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const reward = await prisma.reward.findUnique({ where: { id: params.id } });
  if (!reward) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ reward });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const json = await req.json();
  const data = RewardUpdateSchema.parse(json);
  const reward = await prisma.reward.update({ where: { id: params.id }, data });
  return Response.json({ reward });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    // First delete all redemptions for this reward (cascade delete)
    await prisma.rewardRedemption.deleteMany({
      where: { rewardId: params.id }
    });
    
    await prisma.reward.delete({ where: { id: params.id } });
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting reward:", error);
    return Response.json({ error: "Failed to delete reward" }, { status: 500 });
  }
}
