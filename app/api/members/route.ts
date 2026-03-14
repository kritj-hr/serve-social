import { prisma } from "@/lib/database/prisma";
import { z } from "zod";

const MemberUpsertSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(6),
  email: z.string().email().optional().or(z.literal("")).transform((v) => (v ? v : undefined))
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const phone = searchParams.get("phone") || undefined;

  if (phone) {
    const member = await prisma.member.findFirst({ where: { phone } });
    return Response.json({ member });
  }

  const members = await prisma.member.findMany({
    include: { bookings: true },
    orderBy: { createdAt: "desc" }
  });

  const enriched = members.map((m) => ({
    ...m,
    totalBookings: m.bookings.length
  }));

  return Response.json({ members: enriched });
}

export async function POST(req: Request) {
  const json = await req.json();
  const data = MemberUpsertSchema.parse(json);

  const existing = await prisma.member.findFirst({ where: { phone: data.phone } });
  const member = existing
    ? await prisma.member.update({
        where: { id: existing.id },
        data: { name: data.name, email: data.email }
      })
    : await prisma.member.create({ data });

  return Response.json({ member }, { status: existing ? 200 : 201 });
}

