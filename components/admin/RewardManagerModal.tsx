"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type Reward = {
  id: string;
  name: string;
  description: string;
  pointsRequired: number;
  image: string | null;
  active: boolean;
};

type RewardFormProps = {
  reward: Reward | null;
  onSubmit: (data: Partial<Reward>) => void;
  onCancel: () => void;
  loading?: boolean;
};

export function RewardForm({ reward, onSubmit, onCancel, loading }: RewardFormProps) {
  const [formData, setFormData] = React.useState({
    name: reward?.name || "",
    description: reward?.description || "",
    pointsRequired: reward?.pointsRequired || 100,
    image: reward?.image || "",
    active: reward?.active ?? true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Reward Name
          </label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter reward name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Enter reward description"
            className="h-20 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Points Required
          </label>
          <Input
            type="number"
            value={formData.pointsRequired}
            onChange={(e) => setFormData({ ...formData, pointsRequired: Number(e.target.value) || 0 })}
            placeholder="Enter points required"
            min="1"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Image URL
          </label>
          <Input
            value={formData.image}
            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
            placeholder="Enter image URL (optional)"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Status
          </label>
          <select
            value={formData.active.toString()}
            onChange={(e) => setFormData({ ...formData, active: e.target.value === "true" })}
            className="h-12 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={loading}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={loading || !formData.name.trim()}
          className="flex-1"
        >
          {loading ? "Saving..." : reward ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  );
}
