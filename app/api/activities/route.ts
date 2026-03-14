import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const ActivityCreateSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  date: z.string().min(1),
  time: z.string().min(1),
  endTime: z.string().min(1),
  coach: z.string().min(1),
  maxParticipants: z.number().int().min(1),
  image: z.string().url().optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
  active: z.boolean().optional()
});

export async function GET() {
  const activities = await prisma.activity.findMany({
    include: {
      _count: {
        select: {
          registrations: true
        }
      }
    },
    orderBy: [{ date: "asc" }, { time: "asc" }]
  });
  return Response.json({ activities });
}

export async function POST(req: Request) {
  const json = await req.json();
  const data = ActivityCreateSchema.parse(json);
  const activity = await prisma.activity.create({ 
    data: {
      ...data,
      date: new Date(data.date)
    }
  });
  return Response.json({ activity }, { status: 201 });
}

