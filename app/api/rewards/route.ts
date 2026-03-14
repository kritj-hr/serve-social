import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const RewardCreateSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  pointsRequired: z.number().int().min(1),
  image: z.string().url().optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
  active: z.boolean().optional()
});

export async function GET() {
  const rewards = await prisma.reward.findMany({
    orderBy: { pointsRequired: "asc" }
  });
  return Response.json({ rewards });
}

export async function POST(req: Request) {
  const json = await req.json();
  const data = RewardCreateSchema.parse(json);
  const reward = await prisma.reward.create({ data });
  return Response.json({ reward }, { status: 201 });
}

