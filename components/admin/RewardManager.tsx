"use client";

import * as React from "react";
import { Plus, Trash2, Edit, Gift } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils/cn";

type Reward = {
  id: string;
  name: string;
  description: string;
  pointsRequired: number;
  image: string | null;
  active: boolean;
};

export function RewardManager({ initial }: { initial: Reward[] }) {
  const [rewards, setRewards] = React.useState<Reward[]>(initial);
  const [creating, setCreating] = React.useState(false);
  const [editing, setEditing] = React.useState<Reward | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const [draft, setDraft] = React.useState({
    name: "",
    description: "",
    pointsRequired: 100,
    image: "",
    active: true as Reward["active"]
  });

  async function refresh() {
    const res = await fetch("/api/rewards", { cache: "no-store" });
    const json = await res.json();
    setRewards(json.rewards || []);
  }

  async function create() {
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/rewards", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: draft.name,
          description: draft.description,
          pointsRequired: Number(draft.pointsRequired) || 100,
          image: draft.image || null,
          active: draft.active
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Create failed");
      setDraft({
        name: "",
        description: "",
        pointsRequired: 100,
        image: "",
        active: true
      });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setCreating(false);
    }
  }

  async function update() {
    if (!editing) return;
    setCreating(true);
    setError(null);
    try {
      const res = await fetch(`/api/rewards/${editing.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: draft.name,
          description: draft.description,
          pointsRequired: Number(draft.pointsRequired) || 100,
          image: draft.image || null,
          active: draft.active
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Update failed");
      setEditing(null);
      setDraft({
        name: "",
        description: "",
        pointsRequired: 100,
        image: "",
        active: true
      });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setCreating(false);
    }
  }

  async function toggleStatus(r: Reward) {
    const next = !r.active;
    await fetch(`/api/rewards/${r.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ active: next })
    });
    await refresh();
  }

  async function remove(id: string) {
    if (!confirm("Delete this reward?")) return;
    await fetch(`/api/rewards/${id}`, { method: "DELETE" });
    await refresh();
  }

  function startEdit(r: Reward) {
    setEditing(r);
    setDraft({
      name: r.name,
      description: r.description,
      pointsRequired: r.pointsRequired,
      image: r.image || "",
      active: r.active
    });
  }

  function cancelEdit() {
    setEditing(null);
    setDraft({
      name: "",
      description: "",
      pointsRequired: 100,
      image: "",
      active: true
    });
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit Reward" : "Create Reward"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label className="block md:col-span-2">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Reward Name</div>
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </label>
            <label className="block md:col-span-2">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Description</div>
              <textarea
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className="h-20 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Points Required</div>
              <Input
                type="number"
                value={draft.pointsRequired}
                onChange={(e) => setDraft({ ...draft, pointsRequired: Number(e.target.value) })}
              />
            </label>
            <label className="block md:col-span-2">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Image URL</div>
              <Input value={draft.image} onChange={(e) => setDraft({ ...draft, image: e.target.value })} />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Status</div>
              <select
                value={draft.active.toString()}
                onChange={(e) => setDraft({ ...draft, active: e.target.value === "true" })}
                className="h-12 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </label>
          </div>
          <div className="flex gap-2">
            {editing ? (
              <>
                <Button variant="secondary" onClick={cancelEdit} disabled={creating}>
                  Cancel
                </Button>
                <Button onClick={update} disabled={creating || !draft.name.trim()}>
                  <Edit className="mr-2 h-4 w-4" />
                  Update
                </Button>
              </>
            ) : (
              <Button onClick={create} disabled={creating || !draft.name.trim()}>
                <Plus className="mr-2 h-4 w-4" />
                Create
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Rewards</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200/70 bg-slate-50/80 text-left text-xs font-semibold text-slate-600 dark:bg-[#020617] dark:text-white/80">
                  <th className="px-5 py-3">Reward Name</th>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3">Points Required</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rewards.length === 0 ? (
                  <tr>
                    <td className="px-5 py-5 text-slate-600 dark:text-slate-200" colSpan={5}>
                      No rewards yet.
                    </td>
                  </tr>
                ) : (
                  rewards.map((r) => (
                    <tr key={r.id} className="border-b border-slate-200/60 last:border-b-0 dark:border-slate-700">
                      <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">{r.name}</td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-200">{r.description}</td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-200">{r.pointsRequired} pts</td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
                            r.active
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-orange-200 bg-orange-50 text-orange-700"
                          )}
                        >
                          {r.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => startEdit(r)}
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => toggleStatus(r)}
                          >
                            {r.active ? "Disable" : "Enable"}
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => remove(r.id)}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
