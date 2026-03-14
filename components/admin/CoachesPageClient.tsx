"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Plus } from "lucide-react";
import { CoachManagerNew } from "@/components/admin/CoachManagerNew";

type CoachesPageClientProps = {
  coaches: Array<{
    id: string;
    name: string;
    bio: string | null;
    photo: string | null;
    specialty: string;
    active: boolean;
    pricePerHour: number;
  }>;
};

export function CoachesPageClient({ coaches }: CoachesPageClientProps) {
  const [showCreateModal, setShowCreateModal] = React.useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-primary">Coaches</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-secondary">Create, edit, and manage tennis coaches.</p>
        </div>
        <Button 
          onClick={() => setShowCreateModal(true)}
          className="bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0 font-semibold"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Coach
        </Button>
      </div>
      
      <CoachManagerNew 
        initial={coaches} 
        showCreateModal={showCreateModal}
        setShowCreateModal={setShowCreateModal}
      />
    </div>
  );
}
