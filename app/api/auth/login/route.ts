import { cookies } from "next/headers";
import { prisma } from "@/lib/database/prisma";
import { z } from "zod";
import { createHash } from "crypto";

const LoginSchema = z.object({
  emailOrPhone: z.string().min(3),
  password: z.string().min(6)
});

export async function POST(req: Request) {
  const json = await req.json();
  const data = LoginSchema.parse(json);

  const member = await prisma.member.findFirst({
    where: {
      OR: [
        { email: data.emailOrPhone },
        { phone: data.emailOrPhone }
      ]
    }
  });
  if (!member) {
    return Response.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const passwordHash = createHash("sha256").update(data.password).digest("hex");
  if (member.passwordHash !== passwordHash) {
    return Response.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const cookieStore = cookies();
  cookieStore.set("memberId", member.id, { httpOnly: true, path: "/" });

  return Response.json({ member });
}

