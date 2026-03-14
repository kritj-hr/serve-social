"use client";

import * as React from "react";
import { Eye, Edit, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import { ConfirmModal } from "@/components/ui/Modal";
import { MemberDetailModal } from "./MemberDetailModal";
import { MemberEditModal } from "./MemberEditModal";
import { cn } from "@/lib/utils/cn";

type Member = {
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
};

type MemberManagerProps = {
  initial: Member[];
};

export function MemberManagerNew({ initial }: MemberManagerProps) {
  const [members, setMembers] = React.useState<Member[]>(initial);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Modal states
  const [showDetailModal, setShowDetailModal] = React.useState(false);
  const [showEditModal, setShowEditModal] = React.useState(false);
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);

  // Current member being viewed/edited
  const [currentMember, setCurrentMember] = React.useState<Member | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredMembers = React.useMemo(() => {
    if (!searchQuery) return members;
    const query = searchQuery.toLowerCase();
    return members.filter(member => 
      member.name.toLowerCase().includes(query) ||
      (member.firstName && member.firstName.toLowerCase().includes(query)) ||
      (member.lastName && member.lastName.toLowerCase().includes(query)) ||
      member.phone.includes(query) ||
      (member.email && member.email.toLowerCase().includes(query))
    );
  }, [members, searchQuery]);

  async function refresh() {
    try {
      const res = await fetch("/api/admin/members", { cache: "no-store" });
      const json = await res.json();
      setMembers(json.members || []);
    } catch (e) {
      setError("Failed to refresh members");
    }
  }

  async function handleUpdate(data: Partial<Member>) {
    if (!currentMember) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/members/${currentMember.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Update failed");
      
      setShowEditModal(false);
      setShowDetailModal(false);
      setCurrentMember(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!currentMember) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/members/${currentMember.id}`, {
        method: "DELETE"
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Delete failed");
      
      setShowDeleteModal(false);
      setCurrentMember(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setLoading(false);
    }
  }

  const columns = [
    {
      key: "name" as keyof Member,
      label: "Name",
      render: (value: string, member: Member) => (
        <div>
          <div className="font-semibold text-slate-900 dark:text-white">
            {member.firstName || member.name}
          </div>
          {member.lastName && (
            <div className="text-sm text-slate-600 dark:text-slate-200">{member.lastName}</div>
          )}
        </div>
      )
    },
    {
      key: "phone" as keyof Member,
      label: "Phone",
      render: (value: string) => (
        <span className="text-sm text-slate-600 dark:text-slate-200">{value}</span>
      )
    },
    {
      key: "points" as keyof Member,
      label: "Points",
      render: (value: number) => (
        <span className="text-sm font-medium text-slate-900 dark:text-white">
          {Math.round(Number(value) || 0)}
        </span>
      )
    },
    {
      key: "status" as keyof Member,
      label: "Status",
      render: (_: any, member: Member) => (
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          Active
        </span>
      )
    },
    {
      key: "actions" as keyof Member,
      label: "Actions",
      render: (_: any, member: Member) => (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCurrentMember(member);
              setShowDetailModal(true);
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
          
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCurrentMember(member);
              setShowEditModal(true);
            }}
          >
            <Edit className="h-4 w-4" />
          </Button>
          
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setCurrentMember(member);
              setShowDeleteModal(true);
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      <DataTable
        data={filteredMembers}
        columns={columns}
        searchable={true}
        searchPlaceholder="Search members..."
        onSearch={setSearchQuery}
        emptyMessage="No members found"
      />

      {/* Member Detail Modal */}
      <MemberDetailModal
        member={currentMember}
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setCurrentMember(null);
        }}
        onEdit={() => {
          setShowDetailModal(false);
          setShowEditModal(true);
        }}
      />

      {/* Member Edit Modal */}
      <MemberEditModal
        member={currentMember}
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setCurrentMember(null);
        }}
        onSubmit={handleUpdate}
        loading={loading}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setCurrentMember(null);
        }}
        onConfirm={handleDelete}
        title="Delete Member"
        message={`Are you sure you want to delete "${currentMember?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        loading={loading}
      />
    </div>
  );
}
