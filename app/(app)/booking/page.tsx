import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { BookingWizard } from "@/components/booking/BookingWizard";

export const dynamic = "force-dynamic";

export default async function BookingPage() {
  const memberId = cookies().get("memberId")?.value;
  if (!memberId) {
    redirect("/login");
  }

  const [courts, coaches] = await Promise.all([
    prisma.court.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.coach.findMany({ orderBy: { createdAt: "desc" } })
  ]);

  return (
    <BookingWizard
      courts={courts.map((c) => ({
        id: c.id,
        name: c.name,
        image: c.image,
        type: c.type,
        pricePerHour: c.pricePerHour,
        status: c.status
      }))}
      coaches={coaches.map((c) => ({
        id: c.id,
        name: c.name,
        photo: c.photo,
        specialty: c.specialty,
        pricePerHour: c.pricePerHour,
        active: c.active
      }))}
    />
  );
}


