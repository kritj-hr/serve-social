"use client";

import * as React from "react";
import { Plus, Edit, Trash2, Ticket, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmModal } from "@/components/ui/Modal";
import { DataTable } from "@/components/ui/DataTable";
import { cn } from "@/lib/utils/cn";

type Coupon = {
  id: string;
  code: string;
  title: string;
  description: string;
  discount: number;
  discountType: string;
  minOrder: number;
  maxDiscount: number | null;
  startDate: Date;
  endDate: Date;
  totalLimit: number | null;
  perUserLimit: number;
  active: boolean;
  _count: { usages: number };
};

type CouponsPageClientProps = {
  coupons: Coupon[];
};

export function CouponsPageClient({ coupons: initial }: CouponsPageClientProps) {
  const [coupons, setCoupons] = React.useState<Coupon[]>(initial);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [showEditModal, setShowEditModal] = React.useState(false);
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);
  const [currentCoupon, setCurrentCoupon] = React.useState<Coupon | null>(null);
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredCoupons = React.useMemo(() => {
    if (!searchQuery) return coupons;
    const query = searchQuery.toLowerCase();
    return coupons.filter(c =>
      c.code.toLowerCase().includes(query) ||
      c.title.toLowerCase().includes(query) ||
      c.description.toLowerCase().includes(query)
    );
  }, [coupons, searchQuery]);

  async function refresh() {
    try {
      const res = await fetch("/api/coupons", { cache: "no-store" });
      const json = await res.json();
      setCoupons(json.coupons || []);
    } catch (e) {
      setError("Failed to refresh coupons");
    }
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData(e.currentTarget);
      const data = {
        code: (formData.get("code") as string).toUpperCase(),
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        discount: parseInt(formData.get("discount") as string),
        discountType: formData.get("discountType") as string,
        minOrder: parseInt(formData.get("minOrder") as string) || 0,
        maxDiscount: formData.get("maxDiscount") ? parseInt(formData.get("maxDiscount") as string) : undefined,
        startDate: formData.get("startDate") as string,
        endDate: formData.get("endDate") as string,
        totalLimit: formData.get("totalLimit") ? parseInt(formData.get("totalLimit") as string) : undefined,
        perUserLimit: parseInt(formData.get("perUserLimit") as string) || 1,
        active: true
      };

      const res = await fetch("/api/coupons", {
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

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!currentCoupon) return;

    setLoading(true);
    setError(null);
    try {
      const formData = new FormData(e.currentTarget);
      const data = {
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        discount: parseInt(formData.get("discount") as string),
        discountType: formData.get("discountType") as string,
        minOrder: parseInt(formData.get("minOrder") as string) || 0,
        maxDiscount: formData.get("maxDiscount") ? parseInt(formData.get("maxDiscount") as string) : null,
        startDate: formData.get("startDate") as string,
        endDate: formData.get("endDate") as string,
        totalLimit: formData.get("totalLimit") ? parseInt(formData.get("totalLimit") as string) : null,
        perUserLimit: parseInt(formData.get("perUserLimit") as string) || 1,
        active: formData.get("active") === "on"
      };

      const res = await fetch(`/api/coupons/${currentCoupon.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Update failed");

      setShowEditModal(false);
      setCurrentCoupon(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!currentCoupon) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/coupons/${currentCoupon.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");

      setShowDeleteModal(false);
      setCurrentCoupon(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setLoading(false);
    }
  }

  function copyCode(code: string) {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  }

  const columns = [
    {
      key: "code" as keyof Coupon,
      label: "Code",
      render: (value: string, coupon: Coupon) => (
        <div className="flex items-center gap-2">
          <span className="font-mono font-semibold text-slate-900 dark:text-white tracking-wider">{value}</span>
          <button
            onClick={() => copyCode(value)}
            className="rounded bg-slate-200 p-1 hover:bg-slate-300 dark:bg-[#252525] dark:hover:bg-[#333]"
          >
            {copiedCode === value ? (
              <Check className="h-3 w-3 text-green-600 dark:text-[#34D399]" />
            ) : (
              <Copy className="h-3 w-3 text-slate-500 dark:text-[#A0A0A0]" />
            )}
          </button>
        </div>
      )
    },
    {
      key: "title" as keyof Coupon,
      label: "Coupon",
      render: (value: string, coupon: Coupon) => (
        <div>
          <div className="font-semibold text-slate-900 dark:text-white">{value}</div>
          <div className="text-xs text-slate-500 line-clamp-1 dark:text-[#707070]">{coupon.description}</div>
        </div>
      )
    },
    {
      key: "discount" as keyof Coupon,
      label: "Discount",
      render: (value: number, coupon: Coupon) => (
        <span className="text-[#B22222] font-semibold">
          {coupon.discountType === "percentage" ? `${value}%` : `${value} pts`}
        </span>
      )
    },
    {
      key: "usage" as keyof Coupon,
      label: "Usage",
      render: (_: any, coupon: Coupon) => (
        <span className="text-sm text-slate-600 dark:text-[#A0A0A0]">
          {coupon._count.usages}
          {coupon.totalLimit ? ` / ${coupon.totalLimit}` : ""}
        </span>
      )
    },
    {
      key: "endDate" as keyof Coupon,
      label: "Expires",
      render: (value: Date) => (
        <span className="text-sm text-slate-500 dark:text-[#707070]">
          {new Date(value).toLocaleDateString()}
        </span>
      )
    },
    {
      key: "active" as keyof Coupon,
      label: "Status",
      render: (value: boolean) => (
        <span className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
          value
            ? "border-[#0A2B1F] bg-[#0A2B1F] text-[#34D399]"
            : "border-[#2B1F0A] bg-[#2B1F0A] text-[#FBBF24]"
        )}>
          {value ? "Active" : "Inactive"}
        </span>
      )
    },
    {
      key: "actions" as keyof Coupon,
      label: "Actions",
      render: (_: any, coupon: Coupon) => (
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => { setCurrentCoupon(coupon); setShowEditModal(true); }}
            className="bg-[#252525] hover:bg-[#333] border-0"
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => { setCurrentCoupon(coupon); setShowDeleteModal(true); }}
            className="bg-[#B22222]/20 hover:bg-[#B22222]/30 text-[#B22222] border-0"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-primary">Coupons</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-secondary">Manage coupons for members (Line OA style).</p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Coupon
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-[#B22222]/30 bg-[#B22222]/10 p-4 text-sm text-[#B22222]">
          {error}
        </div>
      )}

      <DataTable
        data={filteredCoupons}
        columns={columns}
        searchable
        searchPlaceholder="Search coupons..."
        onSearch={setSearchQuery}
        emptyMessage="No coupons found"
      />

      {/* Create Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create Coupon" size="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <CouponFormFields coupon={null} />
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)} className="flex-1 bg-[#252525] text-[#F5F5F5] border-0">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0">
              {loading ? "Creating..." : "Create"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={showEditModal} onClose={() => { setShowEditModal(false); setCurrentCoupon(null); }} title="Edit Coupon" size="md">
        <form onSubmit={handleUpdate} className="space-y-4">
          <CouponFormFields coupon={currentCoupon} />
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => { setShowEditModal(false); setCurrentCoupon(null); }} className="flex-1 bg-[#252525] text-[#F5F5F5] border-0">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0">
              {loading ? "Saving..." : "Update"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => { setShowDeleteModal(false); setCurrentCoupon(null); }}
        onConfirm={handleDelete}
        title="Delete Coupon"
        message={`Delete coupon "${currentCoupon?.code}"? This cannot be undone.`}
        confirmText="Delete"
        loading={loading}
      />
    </div>
  );
}

function CouponFormFields({ coupon }: { coupon: Coupon | null }) {
  const today = new Date().toISOString().split("T")[0];
  const defaultEnd = new Date();
  defaultEnd.setMonth(defaultEnd.getMonth() + 1);

  return (
    <>
      {!coupon && (
        <div>
          <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Code *</label>
          <input
            name="code"
            required
            minLength={3}
            maxLength={20}
            placeholder="e.g., SUMMER2024"
            className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5] font-mono uppercase"
          />
        </div>
      )}
      <div>
        <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Title *</label>
        <input
          name="title"
          defaultValue={coupon?.title || ""}
          required
          placeholder="e.g., Summer Special Discount"
          className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Description *</label>
        <textarea
          name="description"
          defaultValue={coupon?.description || ""}
          required
          rows={2}
          className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Discount Value *</label>
          <input
            name="discount"
            type="number"
            min="0"
            defaultValue={coupon?.discount || 10}
            required
            className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Type *</label>
          <select
            name="discountType"
            defaultValue={coupon?.discountType || "fixed"}
            className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
          >
            <option value="fixed">Fixed (pts)</option>
            <option value="percentage">Percentage (%)</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Min Order</label>
          <input
            name="minOrder"
            type="number"
            min="0"
            defaultValue={coupon?.minOrder || 0}
            className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Max Discount</label>
          <input
            name="maxDiscount"
            type="number"
            min="0"
            defaultValue={coupon?.maxDiscount || ""}
            placeholder="For % only"
            className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Start Date *</label>
          <input
            name="startDate"
            type="date"
            defaultValue={coupon ? new Date(coupon.startDate).toISOString().split("T")[0] : today}
            required
            className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#A0A0A0] mb-1">End Date *</label>
          <input
            name="endDate"
            type="date"
            defaultValue={coupon ? new Date(coupon.endDate).toISOString().split("T")[0] : defaultEnd.toISOString().split("T")[0]}
            required
            className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Total Limit</label>
          <input
            name="totalLimit"
            type="number"
            min="1"
            defaultValue={coupon?.totalLimit || ""}
            placeholder="Optional"
            className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#A0A0A0] mb-1">Per-User Limit *</label>
          <input
            name="perUserLimit"
            type="number"
            min="1"
            defaultValue={coupon?.perUserLimit || 1}
            required
            className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#252525] rounded-lg text-[#F5F5F5]"
          />
        </div>
      </div>
      {coupon && (
        <div className="flex items-center gap-2">
          <input
            name="active"
            type="checkbox"
            defaultChecked={coupon.active}
            className="w-4 h-4"
          />
          <label className="text-sm text-[#A0A0A0]">Active</label>
        </div>
      )}
    </>
  );
}
