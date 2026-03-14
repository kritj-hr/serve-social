import { prisma } from "@/lib/database/prisma";
import { z } from "zod";
import { createHash } from "crypto";

const RegisterSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().min(6),
  email: z.string().email(),
  password: z.string().min(6),
  otp: z.string().length(6)
});

export async function POST(req: Request) {
  const json = await req.json();
  const data = RegisterSchema.parse(json);

  // Verify OTP (mock verification - should be "123456")
  if (data.otp !== "123456") {
    return Response.json({ error: "Invalid OTP" }, { status: 400 });
  }

  const fullName = `${data.firstName} ${data.lastName}`.trim();

  const existingEmail = await prisma.member.findUnique({
    where: { email: data.email }
  });
  if (existingEmail) {
    return Response.json({ error: "Email already registered" }, { status: 400 });
  }

  const existingPhone = await prisma.member.findUnique({
    where: { phone: data.phone }
  });
  if (existingPhone) {
    return Response.json({ error: "Phone already registered" }, { status: 400 });
  }

  const passwordHash = createHash("sha256").update(data.password).digest("hex");

  await prisma.member.create({
    data: {
      name: fullName,
      email: data.email,
      phone: data.phone,
      firstName: data.firstName,
      lastName: data.lastName,
      passwordHash
    }
  });

  return Response.json({ ok: true }, { status: 201 });
}

