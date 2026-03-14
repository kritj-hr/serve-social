"use client";

import * as React from "react";
import { Plus, Edit, Trash2, Power, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { DataTable } from "@/components/ui/DataTable";
import { RewardForm } from "./RewardManagerModal";
import { cn } from "@/lib/utils/cn";

type Reward = {
  id: string;
  name: string;
  description: string;
  pointsRequired: number;
  image: string | null;
  active: boolean;
};

type RewardManagerProps = {
  initial: Reward[];
  showCreateModal?: boolean;
  setShowCreateModal?: (show: boolean) => void;
};

export function RewardManagerNew({ initial, showCreateModal: externalShowCreateModal, setShowCreateModal: externalSetShowCreateModal }: RewardManagerProps) {
  const [rewards, setRewards] = React.useState<Reward[]>(initial);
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
  const [currentReward, setCurrentReward] = React.useState<Reward | null>(null);
  const [pendingStatus, setPendingStatus] = React.useState<boolean | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredRewards = React.useMemo(() => {
    if (!searchQuery) return rewards;
    const query = searchQuery.toLowerCase();
    return rewards.filter(reward => 
      reward.name.toLowerCase().includes(query) ||
      reward.description.toLowerCase().includes(query)
    );
  }, [rewards, searchQuery]);

  async function refresh() {
    try {
      const res = await fetch("/api/rewards", { cache: "no-store" });
      const json = await res.json();
      setRewards(json.rewards || []);
    } catch (e) {
      setError("Failed to refresh rewards");
    }
  }

  async function handleCreate(data: Partial<Reward>) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/rewards", {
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

  async function handleUpdate(data: Partial<Reward>) {
    if (!currentReward) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/rewards/${currentReward.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Update failed");
      
      setShowEditModal(false);
      setCurrentReward(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!currentReward) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/rewards/${currentReward.id}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Delete failed");
      
      setShowDeleteModal(false);
      setCurrentReward(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleStatus() {
    if (!currentReward || pendingStatus === null) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/rewards/${currentReward.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ active: pendingStatus })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Status update failed");
      
      setShowStatusModal(false);
      setCurrentReward(null);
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
      key: "name" as keyof Reward,
      label: "Reward Name",
      render: (value: string) => (
        <span className="font-semibold text-slate-900 dark:text-white">{value}</span>
      )
    },
    {
      key: "description" as keyof Reward,
      label: "Description",
      render: (value: string) => (
        <span className="block max-w-xs truncate text-sm text-slate-600 dark:text-slate-200">
          {value}
        </span>
      )
    },
    {
      key: "pointsRequired" as keyof Reward,
      label: "Points Required",
      render: (value: number) => (
        <span className="text-sm font-medium text-slate-900 dark:text-white">
          {(Number(value) || 0)} pts
        </span>
      )
    },
    {
      key: "active" as keyof Reward,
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
      key: "actions" as keyof Reward,
      label: "Actions",
      render: (_: any, reward: Reward) => (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCurrentReward(reward);
              setShowEditModal(true);
            }}
          >
            <Edit className="h-4 w-4" />
          </Button>
          
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCurrentReward(reward);
              setPendingStatus(!reward.active);
              setShowStatusModal(true);
            }}
          >
            {reward.active ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
          </Button>
          
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setCurrentReward(reward);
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
        data={filteredRewards}
        columns={columns}
        searchable={true}
        searchPlaceholder="Search rewards..."
        onSearch={setSearchQuery}
        emptyMessage="No rewards found"
      />

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Reward"
        size="md"
      >
        <RewardForm
          reward={null}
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
          setCurrentReward(null);
        }}
        title="Edit Reward"
        size="md"
      >
        <RewardForm
          reward={currentReward}
          onSubmit={handleUpdate}
          onCancel={() => {
            setShowEditModal(false);
            setCurrentReward(null);
          }}
          loading={loading}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setCurrentReward(null);
        }}
        onConfirm={handleDelete}
        title="Delete Reward"
        message={`Are you sure you want to delete "${currentReward?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        loading={loading}
      />

      {/* Status Toggle Modal */}
      <ConfirmModal
        isOpen={showStatusModal}
        onClose={() => {
          setShowStatusModal(false);
          setCurrentReward(null);
          setPendingStatus(null);
        }}
        onConfirm={handleToggleStatus}
        title={`${pendingStatus ? "Enable" : "Disable"} Reward`}
        message={`Are you sure you want to ${pendingStatus ? "enable" : "disable"} "${currentReward?.name}"?`}
        confirmText={pendingStatus ? "Enable" : "Disable"}
        loading={loading}
      />
    </div>
  );
}
