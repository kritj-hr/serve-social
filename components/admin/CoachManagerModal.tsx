"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type Coach = {
  id: string;
  name: string;
  bio: string | null;
  photo: string | null;
  specialty: string;
  active: boolean;
  pricePerHour: number;
};

type CoachFormProps = {
  coach: Coach | null;
  onSubmit: (data: Partial<Coach>) => void;
  onCancel: () => void;
  loading?: boolean;
};

export function CoachForm({ coach, onSubmit, onCancel, loading }: CoachFormProps) {
  const [formData, setFormData] = React.useState({
    name: coach?.name || "",
    bio: coach?.bio || "",
    photo: coach?.photo || "",
    specialty: coach?.specialty || "Tennis Coaching",
    pricePerHour: coach?.pricePerHour || 800,
    active: coach?.active ?? true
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
            Coach Name
          </label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter coach name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Bio
          </label>
          <textarea
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            placeholder="Enter coach bio and experience"
            className="h-24 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Specialty
            </label>
            <select
              value={formData.specialty}
              onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              required
            >
              <option value="Tennis Coaching">Tennis Coaching</option>
              <option value="Junior Tennis">Junior Tennis</option>
              <option value="Advanced Tennis">Advanced Tennis</option>
              <option value="Fitness Training">Fitness Training</option>
              <option value="Mental Coaching">Mental Coaching</option>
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
            Photo URL
          </label>
          <Input
            value={formData.photo}
            onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
            placeholder="Enter photo URL (optional)"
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
          {loading ? "Saving..." : coach ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  );
}
