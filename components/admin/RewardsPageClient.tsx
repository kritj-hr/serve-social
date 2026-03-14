"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Plus } from "lucide-react";
import { RewardManagerNew } from "@/components/admin/RewardManagerNew";

type RewardsPageClientProps = {
  rewards: Array<{
    id: string;
    name: string;
    description: string;
    pointsRequired: number;
    image: string | null;
    active: boolean;
  }>;
};

export function RewardsPageClient({ rewards }: RewardsPageClientProps) {
  const [showCreateModal, setShowCreateModal] = React.useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-primary">Rewards</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-secondary">Create, edit, and manage loyalty rewards.</p>
        </div>
        <Button 
          onClick={() => setShowCreateModal(true)}
          className="bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0 font-semibold"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Reward
        </Button>
      </div>
      
      <RewardManagerNew 
        initial={rewards} 
        showCreateModal={showCreateModal}
        setShowCreateModal={setShowCreateModal}
      />
    </div>
  );
}
