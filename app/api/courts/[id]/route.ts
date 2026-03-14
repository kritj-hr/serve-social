import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const CourtUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  image: z.string().url().optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
  type: z.string().min(1).optional(),
  pricePerHour: z.number().int().min(0).optional(),
  status: z.enum(["AVAILABLE", "MAINTENANCE"]).optional()
});

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const court = await prisma.court.findUnique({ where: { id: params.id } });
  if (!court) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ court });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const json = await req.json();
  const data = CourtUpdateSchema.parse(json);
  const court = await prisma.court.update({ where: { id: params.id }, data });
  return Response.json({ court });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  await prisma.court.delete({ where: { id: params.id } });
  return new Response(null, { status: 204 });
}

