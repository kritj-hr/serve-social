"use client";

import * as React from "react";
import { Plus, Edit, Trash2, Power, PowerOff, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { DataTable } from "@/components/ui/DataTable";
import { ActivityForm } from "./ActivityManagerModal";
import { cn } from "@/lib/utils/cn";

type Activity = {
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
};

type ActivityManagerProps = {
  initial: Activity[];
  showCreateModal?: boolean;
  setShowCreateModal?: (show: boolean) => void;
};

export function ActivityManagerNew({ initial, showCreateModal: externalShowCreateModal, setShowCreateModal: externalSetShowCreateModal }: ActivityManagerProps) {
  const [activities, setActivities] = React.useState<Activity[]>(initial);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Modal states
  const [internalShowCreateModal, setInternalShowCreateModal] = React.useState(false);
  const [showEditModal, setShowEditModal] = React.useState(false);
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);
  const [showStatusModal, setShowStatusModal] = React.useState(false);

  // Use external modal state if provided, otherwise use internal
  const showCreateModal = externalShowCreateModal ?? internalShowCreateModal;
  const setShowCreateModal = externalSetShowCreateModal ?? setInternalShowCreateModal;

  // Current item being edited/deleted
  const [currentActivity, setCurrentActivity] = React.useState<Activity | null>(null);
  const [pendingStatus, setPendingStatus] = React.useState<boolean | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredActivities = React.useMemo(() => {
    if (!searchQuery) return activities;
    const query = searchQuery.toLowerCase();
    return activities.filter(activity => 
      activity.title.toLowerCase().includes(query) ||
      activity.description.toLowerCase().includes(query) ||
      activity.coach.toLowerCase().includes(query)
    );
  }, [activities, searchQuery]);

  async function refresh() {
    try {
      const res = await fetch("/api/activities", { cache: "no-store" });
      const json = await res.json();
      setActivities(json.activities || []);
    } catch (e) {
      setError("Failed to refresh activities");
    }
  }

  async function handleCreate(data: Partial<Activity>) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Create failed");
      
      setShowCreateModal(false);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate(data: Partial<Activity>) {
    if (!currentActivity) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/activities/${currentActivity.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Update failed");
      
      setShowEditModal(false);
      setCurrentActivity(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!currentActivity) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/activities/${currentActivity.id}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Delete failed");
      
      setShowDeleteModal(false);
      setCurrentActivity(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleStatus() {
    if (!currentActivity || pendingStatus === null) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/activities/${currentActivity.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ active: pendingStatus })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Status update failed");
      
      setShowStatusModal(false);
      setCurrentActivity(null);
      setPendingStatus(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Status update failed");
    } finally {
      setLoading(false);
    }
  }

  const columns = [
    {
      key: "title" as keyof Activity,
      label: "Activity Title",
      render: (value: string) => (
        <span className="font-semibold text-slate-900 dark:text-white">{value}</span>
      )
    },
    {
      key: "coach" as keyof Activity,
      label: "Coach",
      render: (value: string) => (
        <span className="text-sm text-slate-600 dark:text-slate-200">{value}</span>
      )
    },
    {
      key: "date" as keyof Activity,
      label: "Date",
      render: (value: Date) => (
        <span className="text-sm text-slate-600 dark:text-slate-200">
          {value ? new Date(value).toLocaleDateString() : "-"}
        </span>
      )
    },
    {
      key: "time" as keyof Activity,
      label: "Time",
      render: (value: string, activity: Activity) => (
        <span className="text-sm text-slate-600 dark:text-slate-200">
          {value} - {activity.endTime}
        </span>
      )
    },
    {
      key: "participants" as keyof Activity,
      label: "Participants",
      render: (_: any, activity: Activity) => (
        <div className="flex items-center gap-1">
          <Users className="h-3.5 w-3.5" />
          <span className="text-sm text-slate-600 dark:text-slate-200">
            {activity._count?.registrations || 0}/{activity.maxParticipants}
          </span>
        </div>
      )
    },
    {
      key: "active" as keyof Activity,
      label: "Status",
      render: (value: boolean) => (
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
            value
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-orange-200 bg-orange-50 text-orange-700"
          )}
        >
          {value ? "Active" : "Inactive"}
        </span>
      )
    },
    {
      key: "actions" as keyof Activity,
      label: "Actions",
      render: (_: any, activity: Activity) => (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCurrentActivity(activity);
              setShowEditModal(true);
            }}
          >
            <Edit className="h-4 w-4" />
          </Button>
          
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCurrentActivity(activity);
              setPendingStatus(!activity.active);
              setShowStatusModal(true);
            }}
          >
            {activity.active ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
          </Button>
          
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setCurrentActivity(activity);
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
        data={filteredActivities}
        columns={columns}
        searchable={true}
        searchPlaceholder="Search activities..."
        onSearch={setSearchQuery}
        emptyMessage="No activities found"
      />

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Activity"
        size="lg"
      >
        <ActivityForm
          activity={null}
          onSubmit={handleCreate}
          onCancel={() => setShowCreateModal(false)}
          loading={loading}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setCurrentActivity(null);
        }}
        title="Edit Activity"
        size="lg"
      >
        <ActivityForm
          activity={currentActivity}
          onSubmit={handleUpdate}
          onCancel={() => {
            setShowEditModal(false);
            setCurrentActivity(null);
          }}
          loading={loading}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setCurrentActivity(null);
        }}
        onConfirm={handleDelete}
        title="Delete Activity"
        message={`Are you sure you want to delete "${currentActivity?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        loading={loading}
      />

      {/* Status Toggle Modal */}
      <ConfirmModal
        isOpen={showStatusModal}
        onClose={() => {
          setShowStatusModal(false);
          setCurrentActivity(null);
          setPendingStatus(null);
        }}
        onConfirm={handleToggleStatus}
        title={`${pendingStatus ? "Enable" : "Disable"} Activity`}
        message={`Are you sure you want to ${pendingStatus ? "enable" : "disable"} "${currentActivity?.title}"?`}
        confirmText={pendingStatus ? "Enable" : "Disable"}
        loading={loading}
      />
    </div>
  );
}
