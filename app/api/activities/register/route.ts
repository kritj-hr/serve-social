import { cookies } from "next/headers";
import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const RegisterActivitySchema = z.object({
  activityId: z.string().min(1)
});

export async function POST(req: Request) {
  const cookieStore = cookies();
  const memberId = cookieStore.get("memberId")?.value;
  if (!memberId) return Response.json({ error: "Not authenticated" }, { status: 401 });

  const json = await req.json();
  const data = RegisterActivitySchema.parse(json);

  const activity = await prisma.activity.findUnique({ where: { id: data.activityId } });
  if (!activity) return Response.json({ error: "Activity not found" }, { status: 404 });

  const count = await prisma.activityRegistration.count({
    where: { activityId: data.activityId }
  });
  if (count >= activity.capacity) {
    return Response.json({ error: "Activity is full" }, { status: 409 });
  }

  await prisma.activityRegistration.create({
    data: { activityId: data.activityId, memberId }
  });

  await prisma.member.update({
    where: { id: memberId },
    data: { points: { increment: 20 } }
  });

  return Response.json({ ok: true });
}

