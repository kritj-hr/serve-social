"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Plus } from "lucide-react";
import { ActivityManagerNew } from "@/components/admin/ActivityManagerNew";

type ActivitiesPageClientProps = {
  activities: Array<{
    id: string;
    title: string;
    description: string;
    date: Date;
    time: string;
    endTime: string;
    coach: string;
    maxParticipants: number;
    image: string | null;
    active: boolean;
    _count?: {
      registrations: number;
    };
  }>;
};

export function ActivitiesPageClient({ activities }: ActivitiesPageClientProps) {
  const [showCreateModal, setShowCreateModal] = React.useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-primary">Activities</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-secondary">Create, edit, and manage club activities.</p>
        </div>
        <Button 
          onClick={() => setShowCreateModal(true)}
          className="bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0 font-semibold"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Activity
        </Button>
      </div>
      
      <ActivityManagerNew 
        initial={activities} 
        showCreateModal={showCreateModal}
        setShowCreateModal={setShowCreateModal}
      />
    </div>
  );
}
