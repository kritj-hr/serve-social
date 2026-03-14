import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = cookies();
  cookieStore.delete("memberId");
  
  return Response.json({ ok: true });
}
