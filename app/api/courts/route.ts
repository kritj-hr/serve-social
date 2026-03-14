import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const CourtCreateSchema = z.object({
  name: z.string().min(1),
  image: z.string().url().optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
  type: z.string().min(1),
  pricePerHour: z.number().int().min(0),
  status: z.enum(["AVAILABLE", "MAINTENANCE"]).optional()
});

export async function GET() {
  const courts = await prisma.court.findMany({
    orderBy: { createdAt: "desc" }
  });
  return Response.json({ courts });
}

export async function POST(req: Request) {
  const json = await req.json();
  const data = CourtCreateSchema.parse(json);
  const court = await prisma.court.create({ data });
  return Response.json({ court }, { status: 201 });
}

