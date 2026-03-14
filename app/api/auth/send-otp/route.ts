import { z } from "zod";

const SendOtpSchema = z.object({
  phone: z.string().min(6)
});

export async function POST(req: Request) {
  const json = await req.json();
  const data = SendOtpSchema.parse(json);

  // Mock OTP sending - in real app, this would send SMS
  console.log(`Sending OTP to ${data.phone}: 123456`);

  return Response.json({ 
    message: "OTP sent successfully",
    mockOtp: "123456" // Only for development
  });
}
