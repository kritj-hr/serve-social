import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const memberId = cookies().get("memberId")?.value;

  // If user is logged in, redirect to home
  if (memberId) {
    redirect("/home");
  }

  // If not logged in, redirect to login
  redirect("/login");
}

