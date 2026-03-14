import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ActivityRegisterButton } from "@/components/activities/ActivityRegisterButton";

export const dynamic = "force-dynamic";

export default async function ActivitiesPage() {
  const memberId = cookies().get("memberId")?.value;
  if (!memberId) redirect("/login");

  const activities = await prisma.activity.findMany({
    orderBy: [{ date: "asc" }, { time: "asc" }]
  });

  return (
    <div className="space-y-8">
      <div>
        <div className="text-2xl font-semibold text-primary">Activities</div>
        <div className="mt-2 text-sm text-secondary">
          Join group sessions and earn loyalty points.
        </div>
      </div>

      {activities.length === 0 ? (
        <div className="rounded-lg bg-card p-8 text-sm text-secondary">
          No activities available yet.
        </div>
      ) : (
        <div className="grid gap-6">
          {activities.map((a) => (
            <div key={a.id} className="w-full rounded-lg bg-card p-6">
              <div className="mb-4 flex items-start justify-between">
                <h3 className="text-lg font-semibold text-primary">{a.title}</h3>
                <span className="rounded px-3 py-1.5 text-xs font-semibold bg-[#0A2B1F] text-[#34D399]">
                  AVAILABLE
                </span>
              </div>

              <div className="mb-4 space-y-3 text-sm text-secondary">
                <div className="leading-relaxed">{a.description}</div>
                <div>
                  Coach: <span className="font-semibold text-primary">{a.coach}</span>
                </div>
                <div>
                  {a.date
                    ? new Date(a.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric"
                      })
                    : "No date"}{" "}
                  • {a.time}
                </div>
                <div>Capacity: {a.capacity || 0} spots</div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#252525]/40 pt-4">
                <div className="text-xl font-bold text-primary">
                  ${(Number(a.price) || 0).toFixed(2)}
                </div>
                <ActivityRegisterButton
                  activityId={a.id}
                  activity={{
                    title: a.title,
                    date: a.date,
                    time: a.time,
                    coach: a.coach
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


