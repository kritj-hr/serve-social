import { cookies } from "next/headers";
import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const RedeemSchema = z.object({
  rewardId: z.string().min(1)
});

export async function POST(req: Request) {
  const cookieStore = cookies();
  const memberId = cookieStore.get("memberId")?.value;
  if (!memberId) return Response.json({ error: "Not authenticated" }, { status: 401 });

  const json = await req.json();
  const data = RedeemSchema.parse(json);

  const [member, reward] = await Promise.all([
    prisma.member.findUnique({ where: { id: memberId } }),
    prisma.reward.findUnique({ where: { id: data.rewardId } })
  ]);

  if (!member || !reward) {
    return Response.json({ error: "Member or reward not found" }, { status: 404 });
  }

  if (member.points < reward.pointsRequired) {
    return Response.json({ error: "Not enough points" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.rewardRedemption.create({
      data: { rewardId: reward.id, memberId }
    }),
    prisma.member.update({
      where: { id: memberId },
      data: { points: { decrement: reward.pointsRequired } }
    })
  ]);

  return Response.json({ ok: true });
}

