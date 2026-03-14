import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const CoachUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  photo: z.string().url().optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
  specialty: z.string().min(1).optional(),
  pricePerHour: z.number().int().min(0).optional(),
  active: z.boolean().optional()
});

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const coach = await prisma.coach.findUnique({ where: { id: params.id } });
  if (!coach) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ coach });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const json = await req.json();
  const data = CoachUpdateSchema.parse(json);
  const coach = await prisma.coach.update({ where: { id: params.id }, data });
  return Response.json({ coach });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  await prisma.coach.delete({ where: { id: params.id } });
  return new Response(null, { status: 204 });
}

