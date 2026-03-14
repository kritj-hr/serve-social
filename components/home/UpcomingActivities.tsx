export default function UpcomingActivities({ activities }: { activities: any[] }) {
  return (
    <div className="rounded-lg bg-card p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0A2B1F]">
          <div className="h-3 w-3 rounded-full bg-[#34D399]" />
        </div>
        <h3 className="text-lg font-semibold text-primary">Upcoming Activities</h3>
      </div>
      
      <div className="space-y-4">
        {activities.length === 0 ? (
          <div className="py-4 text-sm text-secondary">No activities scheduled.</div>
        ) : (
          activities.map((activity: any) => (
            <div
              key={activity.id}
              className="flex items-center justify-between gap-4 border-b border-slate-200 py-4 last:border-0 dark:border-[#252525]"
            >
              <div>
                <div className="text-base font-semibold text-primary">{activity.title}</div>
                <div className="mt-1 text-sm text-secondary">
                  {activity.date ? new Date(activity.date).toLocaleDateString() : "-"} • {activity.time}
                </div>
              </div>
              <div className="text-right">
                <span className="inline-flex px-3 py-1.5 text-xs font-semibold rounded bg-[#0A2B1F] text-[#34D399]">
                  Registered
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
