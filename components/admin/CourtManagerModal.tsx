"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type Court = {
  id: string;
  name: string;
  image: string | null;
  type: string;
  pricePerHour: number;
  status: string;
};

type CourtFormProps = {
  court: Court | null;
  onSubmit: (data: Partial<Court>) => void;
  onCancel: () => void;
  loading?: boolean;
};

export function CourtForm({ court, onSubmit, onCancel, loading }: CourtFormProps) {
  const [formData, setFormData] = React.useState({
    name: court?.name || "",
    image: court?.image || "",
    type: court?.type || "Hard Court",
    pricePerHour: court?.pricePerHour || 500,
    status: court?.status || "AVAILABLE"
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
            Court Name
          </label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter court name"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Court Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              required
            >
              <option value="Hard Court">Hard Court</option>
              <option value="Clay Court">Clay Court</option>
              <option value="Grass Court">Grass Court</option>
              <option value="Synthetic Court">Synthetic Court</option>
              <option value="Indoor Court">Indoor Court</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Price per Hour (THB)
            </label>
            <Input
              type="number"
              value={formData.pricePerHour}
              onChange={(e) => setFormData({ ...formData, pricePerHour: Number(e.target.value) || 0 })}
              placeholder="Enter price per hour"
              min="0"
              required
            />
          </div>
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
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="h-12 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
          >
            <option value="AVAILABLE">Available</option>
            <option value="MAINTENANCE">Under Maintenance</option>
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
          {loading ? "Saving..." : court ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  );
}
