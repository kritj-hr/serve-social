import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const CoachCreateSchema = z.object({
  name: z.string().min(1),
  photo: z.string().url().optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
  specialty: z.string().min(1),
  pricePerHour: z.number().int().min(0),
  active: z.boolean().optional()
});

export async function GET() {
  const coaches = await prisma.coach.findMany({
    orderBy: { createdAt: "desc" }
  });
  return Response.json({ coaches });
}

export async function POST(req: Request) {
  const json = await req.json();
  const data = CoachCreateSchema.parse(json);
  const coach = await prisma.coach.create({ data });
  return Response.json({ coach }, { status: 201 });
}

