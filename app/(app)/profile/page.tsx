import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const memberId = cookies().get("memberId")?.value;
  if (!memberId) redirect("/login");

  const member = await prisma.member.findUnique({ where: { id: memberId } });
  if (!member) redirect("/login");

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#252525]/60 bg-card p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="h-6 w-6 rounded-full bg-[#B22222]/20 flex items-center justify-center">
            <div className="h-3 w-3 rounded-full bg-[#B22222]" />
          </div>
          <h3 className="text-lg font-semibold text-primary">Profile</h3>
        </div>
        
        <div className="space-y-5">
          <div>
            <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
              Name
            </div>
            <div className="text-base font-semibold text-primary">
              {member.firstName || member.lastName
                ? `${member.firstName || ""} ${member.lastName || ""}`.trim()
                : member.name}
            </div>
          </div>
          <div>
            <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
              Username
            </div>
            <div className="text-base text-secondary">{member.username || "—"}</div>
          </div>
          <div>
            <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
              Phone
            </div>
            <div className="text-base text-secondary">{member.phone}</div>
          </div>
          <div>
            <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
              Email
            </div>
            <div className="text-base text-secondary">{member.email || "—"}</div>
          </div>
          <div className="border-t border-[#252525]/40 pt-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
              Points
            </div>
            <div className="text-2xl font-bold text-[#FBBF24]">
              {Math.round(Number(member.points) || 0)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


