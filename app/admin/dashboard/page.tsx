import { prisma } from "@/lib/database/prisma";
import { parseDateOnly, toDateOnlyString } from "@/lib/utils/date";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { CalendarDays, LandPlot, UserCog, Clock3, Users, Calendar, Gift, TrendingUp } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const today = parseDateOnly(toDateOnlyString(new Date()));

  const [todaysBookings, totalCourts, activeCoaches, upcomingBookings, totalMembers, totalActivities, totalRewards, totalPoints, recentActivity] = await Promise.all([
    prisma.booking.count({ where: { date: today, status: { in: ["CONFIRMED", "PENDING"] } } }),
    prisma.court.count(),
    prisma.coach.count({ where: { active: true } }),
    prisma.booking.findMany({
      where: { status: { in: ["CONFIRMED", "PENDING"] } },
      include: { member: true, court: true, coach: true },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      take: 8
    }),
    prisma.member.count(),
    prisma.activity.count(),
    prisma.reward.count({ where: { active: true } }),
    prisma.member.aggregate({ _sum: { points: true } }),
    prisma.activityRegistration.findMany({
      include: { activity: true, member: true },
      orderBy: { createdAt: "desc" },
      take: 5
    })
  ]);

  return (
    <div className="space-y-8">
      <div>
        <div className="text-2xl font-semibold text-slate-900 dark:text-primary">Dashboard</div>
        <div className="mt-2 text-sm text-slate-600 dark:text-secondary">Overview of today and upcoming sessions.</div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:grid-cols-4">
        <Metric icon={Users} label="Total Members" value={totalMembers} />
        <Metric icon={CalendarDays} label="Today's bookings" value={todaysBookings} />
        <Metric icon={LandPlot} label="Total courts" value={totalCourts} />
        <Metric icon={Calendar} label="Activities" value={totalActivities} />
        <Metric icon={Gift} label="Active Rewards" value={totalRewards} />
        <Metric icon={UserCog} label="Active coaches" value={activeCoaches} />
        <Metric icon={TrendingUp} label="Total Points" value={Math.round(Number(totalPoints._sum.points) || 0)} />
        <Metric icon={Clock3} label="Upcoming bookings" value={upcomingBookings.length} />
      </div>

      <div className="rounded-lg bg-card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-6 w-6 rounded-full bg-[#B22222]/20 flex items-center justify-center">
            <div className="h-3 w-3 rounded-full bg-[#B22222]" />
          </div>
          <h3 className="text-lg font-semibold text-primary">Upcoming Bookings</h3>
        </div>
        
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-[#252525]">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-700 dark:border-[#252525] dark:bg-dark dark:text-white/80">
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">Member</th>
                <th className="px-5 py-3">Court</th>
                <th className="px-5 py-3">Coach</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {upcomingBookings.length === 0 ? (
                <tr>
                  <td className="px-5 py-5 text-slate-500 dark:text-white/70" colSpan={6}>
                    No bookings yet.
                  </td>
                </tr>
              ) : (
                upcomingBookings.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-slate-100 last:border-b-0 dark:border-[#252525]"
                  >
                    <td className="px-5 py-4 text-slate-900 dark:text-white">
                      {b.date ? new Date(b.date).toLocaleDateString() : "-"}
                    </td>
                    <td className="px-5 py-4 text-slate-900 dark:text-white">{b.startTime}</td>
                    <td className="px-5 py-4 text-slate-900 dark:text-white">{b.member.name}</td>
                    <td className="px-5 py-4 text-slate-900 dark:text-white">{b.court.name}</td>
                    <td className="px-5 py-4 text-slate-700 dark:text-white/80">
                      {b.coach ? b.coach.name : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-3 py-1.5 rounded text-xs font-semibold ${
                        b.status === 'CONFIRMED' 
                          ? 'bg-[#0A2B1F] text-[#34D399]' 
                          : 'bg-[#2B1F0A] text-[#FBBF24]'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-card rounded-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-6 w-6 rounded-full bg-[#34D399]/20 flex items-center justify-center">
            <div className="h-3 w-3 rounded-full bg-[#34D399]" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-primary">Recent Activity</h3>
        </div>
        
        <div className="space-y-4">
          {recentActivity.length === 0 ? (
            <div className="py-4 text-sm text-slate-600 dark:text-secondary">No recent activity.</div>
          ) : (
            recentActivity.map((activity) => (
              <div key={activity.id} className="rounded-lg bg-dark p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-primary">
                      {activity.member.name} joined {activity.activity.title}
                    </div>
                    <div className="mt-1 text-xs text-slate-600 dark:text-secondary">
                      {activity.createdAt.toISOString().slice(0, 10)} • {activity.activity.date.toISOString().slice(0, 10)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value
}: {
  icon: React.ElementType;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-lg bg-card p-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-slate-600 dark:text-secondary">{label}</div>
          <div className="mt-2 text-3xl font-bold text-slate-900 dark:text-primary">{value}</div>
        </div>
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-[#B22222]/10 text-[#B22222]">
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}

