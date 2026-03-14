export default function RewardsPreview({ member, rewards }: { member: any, rewards: any[] }) {
  const nextReward = rewards.find((r) => (Number(r.pointsRequired) || 0) > (Number(member.points) || 0)) || null;

  return (
    <div className="rounded-lg bg-card p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2B1F0A]">
          <div className="h-3 w-3 rounded-full bg-[#FBBF24]" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F5F5]">Rewards Preview</h3>
      </div>

      <div className="space-y-3">
        <div className="text-sm text-slate-600 dark:text-[#A0A0A0]">
          Use your points to redeem perks and benefits.
        </div>
        <div className="text-base text-slate-900 dark:text-[#F5F5F5]">
          Your points:{" "}
          <span className="font-bold text-[#CA8A04] dark:text-[#FBBF24]">
            {Math.round(Number(member.points) || 0)}
          </span>
        </div>
        {nextReward && (
          <div className="border-t border-slate-200 pt-2 text-sm text-slate-600 dark:border-[#252525] dark:text-[#A0A0A0]">
            Next reward:{" "}
            <span className="font-medium text-slate-900 dark:text-[#F5F5F5]">
              {nextReward.name}
            </span>{" "}
            ({nextReward.pointsRequired} points)
          </div>
        )}
      </div>
    </div>
  );
}
