"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Plus } from "lucide-react";
import { CourtManagerNew } from "@/components/admin/CourtManagerNew";

type CourtsPageClientProps = {
  courts: Array<{
    id: string;
    name: string;
    image: string | null;
    type: string;
    pricePerHour: number;
    status: string;
  }>;
};

export function CourtsPageClient({ courts }: CourtsPageClientProps) {
  const [showCreateModal, setShowCreateModal] = React.useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-primary">Courts</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-secondary">Create, edit, and manage tennis courts.</p>
        </div>
        <Button 
          onClick={() => setShowCreateModal(true)}
          className="bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0 font-semibold"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Court
        </Button>
      </div>
      
      <CourtManagerNew 
        initial={courts} 
        showCreateModal={showCreateModal}
        setShowCreateModal={setShowCreateModal}
      />
    </div>
  );
}
