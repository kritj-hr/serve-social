"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Users } from "lucide-react";
import { MemberManagerNew } from "@/components/admin/MemberManagerNew";

type MembersPageClientProps = {
  members: Array<{
    id: string;
    name: string;
    firstName: string | null;
    lastName: string | null;
    phone: string;
    email: string | null;
    points: number;
    createdAt: Date;
    _count: {
      bookings: number;
      activityRegistrations: number;
      rewardRedemptions: number;
    };
    bookings: Array<{
      id: string;
      date: Date;
      startTime: string;
      court: {
        name: string;
      };
      status: string;
    }>;
    activityRegistrations: Array<{
      id: string;
      activity: {
        title: string;
        date: Date;
        time: string;
      };
      createdAt: Date;
    }>;
    rewardRedemptions: Array<{
      id: string;
      reward: {
        name: string;
        pointsRequired: number;
      };
      createdAt: Date;
    }>;
  }>;
};

export function MembersPageClient({ members }: MembersPageClientProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-primary">Members</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-secondary">
            View and manage member accounts and loyalty points.
          </p>
        </div>
        <Button disabled variant="secondary" className="text-slate-600 dark:text-secondary">
          <Users className="mr-2 h-4 w-4" />
          Member registration is handled via signup
        </Button>
      </div>
      
      <MemberManagerNew initial={members} />
    </div>
  );
}
