import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const ActivityUpdateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  date: z.string().min(1).optional(),
  time: z.string().min(1).optional(),
  endTime: z.string().min(1).optional(),
  coach: z.string().min(1).optional(),
  maxParticipants: z.number().int().min(1).optional(),
  image: z.string().url().optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
  active: z.boolean().optional()
});

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const activity = await prisma.activity.findUnique({ 
    where: { id: params.id },
    include: {
      _count: {
        select: {
          registrations: true
        }
      }
    }
  });
  if (!activity) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ activity });
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const json = await req.json();
  const data = ActivityUpdateSchema.parse(json);
  
  const activity = await prisma.activity.update({ 
    where: { id: params.id }, 
    data: {
      ...data,
      ...(data.date ? { date: new Date(data.date) } : {})
    }
  });
  return Response.json({ activity });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    // First delete all registrations for this activity (cascade delete)
    await prisma.activityRegistration.deleteMany({
      where: { activityId: params.id }
    });
    
    await prisma.activity.delete({ where: { id: params.id } });
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting activity:", error);
    return Response.json({ error: "Failed to delete activity" }, { status: 500 });
  }
}
