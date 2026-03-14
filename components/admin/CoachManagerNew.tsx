"use client";

import * as React from "react";
import { Plus, Edit, Trash2, Power, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { DataTable } from "@/components/ui/DataTable";
import { CoachForm } from "./CoachManagerModal";
import { cn } from "@/lib/utils/cn";

type Coach = {
  id: string;
  name: string;
  bio: string | null;
  photo: string | null;
  specialty: string;
  active: boolean;
  pricePerHour: number;
};

type CoachManagerProps = {
  initial: Coach[];
  showCreateModal?: boolean;
  setShowCreateModal?: (show: boolean) => void;
};

export function CoachManagerNew({ initial, showCreateModal: externalShowCreateModal, setShowCreateModal: externalSetShowCreateModal }: CoachManagerProps) {
  const [coaches, setCoaches] = React.useState<Coach[]>(initial);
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
  const [currentCoach, setCurrentCoach] = React.useState<Coach | null>(null);
  const [pendingStatus, setPendingStatus] = React.useState<boolean | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredCoaches = React.useMemo(() => {
    if (!searchQuery) return coaches;
    const query = searchQuery.toLowerCase();
    return coaches.filter(coach => 
      coach.name.toLowerCase().includes(query) ||
      coach.specialty.toLowerCase().includes(query) ||
      (coach.bio && coach.bio.toLowerCase().includes(query))
    );
  }, [coaches, searchQuery]);

  async function refresh() {
    try {
      const res = await fetch("/api/coaches", { cache: "no-store" });
      const json = await res.json();
      setCoaches(json.coaches || []);
    } catch (e) {
      setError("Failed to refresh coaches");
    }
  }

  async function handleCreate(data: Partial<Coach>) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/coaches", {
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

  async function handleUpdate(data: Partial<Coach>) {
    if (!currentCoach) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/coaches/${currentCoach.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Update failed");
      
      setShowEditModal(false);
      setCurrentCoach(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!currentCoach) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/coaches/${currentCoach.id}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Delete failed");
      
      setShowDeleteModal(false);
      setCurrentCoach(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleStatus() {
    if (!currentCoach || pendingStatus === null) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/coaches/${currentCoach.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ active: pendingStatus })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Status update failed");
      
      setShowStatusModal(false);
      setCurrentCoach(null);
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
      key: "name" as keyof Coach,
      label: "Coach Name",
      render: (value: string) => (
        <span className="font-semibold text-slate-900 dark:text-white">{value}</span>
      )
    },
    {
      key: "specialty" as keyof Coach,
      label: "Specialty",
      render: (value: string) => (
        <span className="text-sm text-slate-600 dark:text-slate-200">{value}</span>
      )
    },
    {
      key: "pricePerHour" as keyof Coach,
      label: "Price/Hour",
      render: (value: number) => (
        <span className="text-sm font-medium text-slate-900 dark:text-white">
          {(Number(value) || 0)} THB
        </span>
      )
    },
    {
      key: "active" as keyof Coach,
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
      key: "actions" as keyof Coach,
      label: "Actions",
      render: (_: any, coach: Coach) => (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCurrentCoach(coach);
              setShowEditModal(true);
            }}
          >
            <Edit className="h-4 w-4" />
          </Button>
          
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCurrentCoach(coach);
              setPendingStatus(!coach.active);
              setShowStatusModal(true);
            }}
          >
            {coach.active ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
          </Button>
          
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setCurrentCoach(coach);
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
        data={filteredCoaches}
        columns={columns}
        searchable={true}
        searchPlaceholder="Search coaches..."
        onSearch={setSearchQuery}
        emptyMessage="No coaches found"
      />

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Coach"
        size="md"
      >
        <CoachForm
          coach={null}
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
          setCurrentCoach(null);
        }}
        title="Edit Coach"
        size="md"
      >
        <CoachForm
          coach={currentCoach}
          onSubmit={handleUpdate}
          onCancel={() => {
            setShowEditModal(false);
            setCurrentCoach(null);
          }}
          loading={loading}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setCurrentCoach(null);
        }}
        onConfirm={handleDelete}
        title="Delete Coach"
        message={`Are you sure you want to delete "${currentCoach?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        loading={loading}
      />

      {/* Status Toggle Modal */}
      <ConfirmModal
        isOpen={showStatusModal}
        onClose={() => {
          setShowStatusModal(false);
          setCurrentCoach(null);
          setPendingStatus(null);
        }}
        onConfirm={handleToggleStatus}
        title={`${pendingStatus ? "Enable" : "Disable"} Coach`}
        message={`Are you sure you want to ${pendingStatus ? "enable" : "disable"} "${currentCoach?.name}"?`}
        confirmText={pendingStatus ? "Enable" : "Disable"}
        loading={loading}
      />
    </div>
  );
}
