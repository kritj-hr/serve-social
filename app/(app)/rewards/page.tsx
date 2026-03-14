"use client";

import * as React from "react";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { RewardCard } from "@/components/rewards/RewardCard";
import { RedeemModal } from "@/components/rewards/RedeemModal";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

function RewardsClient({ member, rewards }: { member: any; rewards: any[] }) {
  const [selectedReward, setSelectedReward] = React.useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleRedeem(rewardId: string) {
    const reward = rewards.find(r => r.id === rewardId);
    if (!reward) return;

    setSelectedReward(reward);
    setIsModalOpen(true);
    setError(null);
  }

  async function handleConfirmRedeem() {
    if (!selectedReward) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch("/api/rewards/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rewardId: selectedReward.id })
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || "Failed to redeem reward");
      }
      
      // Refresh the page to show updated points
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Redemption failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-2xl font-semibold text-primary">Rewards</div>
          <div className="mt-2 text-sm text-secondary">
            Use your points to redeem perks and benefits.
          </div>
        </div>
        <div className="text-sm text-secondary">
          Your points:{" "}
          <span className="font-bold text-[#FBBF24]">
            {Math.round(Number(member.points) || 0)}
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-[#B22222]/30 bg-[#B22222]/10 p-4 text-sm text-[#B22222]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {rewards.length === 0 ? (
          <div className="rounded-lg bg-card p-6 text-sm text-secondary">
            No rewards available yet.
          </div>
        ) : (
          rewards.map((reward) => (
            <RewardCard
              key={reward.id}
              reward={reward}
              memberPoints={member.points}
              onRedeem={handleRedeem}
              loading={loading}
            />
          ))
        )}
      </div>

      <RedeemModal
        reward={selectedReward}
        memberPoints={member.points}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedReward(null);
        }}
        onConfirm={handleConfirmRedeem}
        loading={loading}
      />
    </div>
  );
}

export default function RewardsPage() {
  const [member, setMember] = React.useState<any>(null);
  const [rewards, setRewards] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const session = getSession();
    
    if (!session || !session.member) {
      window.location.href = "/login";
      return;
    }
    
    setMember(session.member);

    const fetchData = async () => {
      try {
        const [memberData, rewardsData] = await Promise.all([
          fetch(`/api/member/${session.member.id}`).then(r => r.json()).catch(() => ({})),
          fetch(`/api/rewards`).then(r => r.json()).catch(() => ({ rewards: [] }))
        ]);

        // Keep session member if API fails
        setMember(memberData?.member || session.member);
        setRewards(rewardsData?.rewards || []);
      } catch (error) {
        console.error("Failed to fetch data:", error);
        // Keep session member on error
        setMember(session.member);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark">
        <div className="text-secondary">Loading...</div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark">
        <div className="text-secondary">Loading member data...</div>
      </div>
    );
  }

  return <RewardsClient member={member} rewards={rewards} />;
}
