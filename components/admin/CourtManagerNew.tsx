"use client";

import * as React from "react";
import { Plus, Edit, Trash2, Power, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { DataTable } from "@/components/ui/DataTable";
import { CourtForm } from "./CourtManagerModal";
import { cn } from "@/lib/utils/cn";

type Court = {
  id: string;
  name: string;
  image: string | null;
  type: string;
  pricePerHour: number;
  status: string;
};

type CourtManagerProps = {
  initial: Court[];
  showCreateModal?: boolean;
  setShowCreateModal?: (show: boolean) => void;
};

export function CourtManagerNew({ initial, showCreateModal: externalShowCreateModal, setShowCreateModal: externalSetShowCreateModal }: CourtManagerProps) {
  const [courts, setCourts] = React.useState<Court[]>(initial);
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
  const [currentCourt, setCurrentCourt] = React.useState<Court | null>(null);
  const [pendingStatus, setPendingStatus] = React.useState<string | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredCourts = React.useMemo(() => {
    if (!searchQuery) return courts;
    const query = searchQuery.toLowerCase();
    return courts.filter(court => 
      court.name.toLowerCase().includes(query) ||
      court.type.toLowerCase().includes(query)
    );
  }, [courts, searchQuery]);

  async function refresh() {
    try {
      const res = await fetch("/api/courts", { cache: "no-store" });
      const json = await res.json();
      setCourts(json.courts || []);
    } catch (e) {
      setError("Failed to refresh courts");
    }
  }

  async function handleCreate(data: Partial<Court>) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/courts", {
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

  async function handleUpdate(data: Partial<Court>) {
    if (!currentCourt) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/courts/${currentCourt.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Update failed");
      
      setShowEditModal(false);
      setCurrentCourt(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!currentCourt) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/courts/${currentCourt.id}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Delete failed");
      
      setShowDeleteModal(false);
      setCurrentCourt(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleStatus() {
    if (!currentCourt || pendingStatus === null) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/courts/${currentCourt.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: pendingStatus })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Status update failed");
      
      setShowStatusModal(false);
      setCurrentCourt(null);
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
      key: "name" as keyof Court,
      label: "Court Name",
      render: (value: string) => (
        <span className="font-semibold text-slate-900 dark:text-white">{value}</span>
      )
    },
    {
      key: "type" as keyof Court,
      label: "Type",
      render: (value: string) => (
        <span className="text-sm text-slate-600 dark:text-slate-200">{value}</span>
      )
    },
    {
      key: "status" as keyof Court,
      label: "Status",
      render: (value: string) => (
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
            value === "AVAILABLE"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-orange-200 bg-orange-50 text-orange-700"
          )}
        >
          {value === "AVAILABLE" ? "Available" : "Under Maintenance"}
        </span>
      )
    },
    {
      key: "actions" as keyof Court,
      label: "Actions",
      render: (_: any, court: Court) => (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCurrentCourt(court);
              setShowEditModal(true);
            }}
          >
            <Edit className="h-4 w-4" />
          </Button>
          
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCurrentCourt(court);
              setPendingStatus(court.status === "AVAILABLE" ? "MAINTENANCE" : "AVAILABLE");
              setShowStatusModal(true);
            }}
          >
            {court.status === "AVAILABLE" ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
          </Button>
          
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setCurrentCourt(court);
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
        data={filteredCourts}
        columns={columns}
        searchable={true}
        searchPlaceholder="Search courts..."
        onSearch={setSearchQuery}
        emptyMessage="No courts found"
      />

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Court"
        size="md"
      >
        <CourtForm
          court={null}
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
          setCurrentCourt(null);
        }}
        title="Edit Court"
        size="md"
      >
        <CourtForm
          court={currentCourt}
          onSubmit={handleUpdate}
          onCancel={() => {
            setShowEditModal(false);
            setCurrentCourt(null);
          }}
          loading={loading}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setCurrentCourt(null);
        }}
        onConfirm={handleDelete}
        title="Delete Court"
        message={`Are you sure you want to delete "${currentCourt?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        loading={loading}
      />

      {/* Status Toggle Modal */}
      <ConfirmModal
        isOpen={showStatusModal}
        onClose={() => {
          setShowStatusModal(false);
          setCurrentCourt(null);
          setPendingStatus(null);
        }}
        onConfirm={handleToggleStatus}
        title={`${pendingStatus === "AVAILABLE" ? "Enable" : "Disable"} Court`}
        message={`Are you sure you want to ${pendingStatus === "AVAILABLE" ? "enable" : "disable"} "${currentCourt?.name}"?`}
        confirmText={pendingStatus === "AVAILABLE" ? "Enable" : "Disable"}
        loading={loading}
      />
    </div>
  );
}
