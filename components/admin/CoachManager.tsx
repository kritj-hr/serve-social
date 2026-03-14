"use client";

import * as React from "react";
import { Plus, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils/cn";

type Coach = {
  id: string;
  name: string;
  photo: string | null;
  specialty: string;
  pricePerHour: number;
  active: boolean;
};

export function CoachManager({ initial }: { initial: Coach[] }) {
  const [coaches, setCoaches] = React.useState<Coach[]>(initial);
  const [creating, setCreating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [draft, setDraft] = React.useState({
    name: "",
    photo: "",
    specialty: "Technique",
    pricePerHour: 60,
    active: true
  });

  async function refresh() {
    const res = await fetch("/api/coaches", { cache: "no-store" });
    const json = await res.json();
    setCoaches(json.coaches || []);
  }

  async function create() {
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/coaches", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: draft.name,
          photo: draft.photo,
          specialty: draft.specialty,
          pricePerHour: Number(draft.pricePerHour),
          active: draft.active
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Create failed");
      setDraft((d) => ({ ...d, name: "", photo: "" }));
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setCreating(false);
    }
  }

  async function toggleActive(c: Coach) {
    await fetch(`/api/coaches/${c.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ active: !c.active })
    });
    await refresh();
  }

  async function remove(id: string) {
    if (!confirm("Delete this coach?")) return;
    await fetch(`/api/coaches/${id}`, { method: "DELETE" });
    await refresh();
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
          <CardTitle>Create coach</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
            <label className="block lg:col-span-2">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Name</div>
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </label>
            <label className="block lg:col-span-2">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Photo URL</div>
              <Input value={draft.photo} onChange={(e) => setDraft({ ...draft, photo: e.target.value })} />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Specialty</div>
              <Input value={draft.specialty} onChange={(e) => setDraft({ ...draft, specialty: e.target.value })} />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Rate / hour</div>
              <Input
                type="number"
                value={draft.pricePerHour}
                onChange={(e) => setDraft({ ...draft, pricePerHour: Number(e.target.value) })}
              />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Active</div>
              <select
                value={String(draft.active)}
                onChange={(e) => setDraft({ ...draft, active: e.target.value === "true" })}
                className="h-12 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </label>
          </div>
          <Button onClick={create} disabled={creating || !draft.name.trim()}>
            <Plus className="mr-2 h-4 w-4" />
            Create
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Coaches</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200/70 bg-slate-50/80 text-left text-xs font-semibold text-slate-600 dark:bg-[#020617] dark:text-white/80">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Specialty</th>
                  <th className="px-5 py-3">Rate</th>
                  <th className="px-5 py-3">Active</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {coaches.length === 0 ? (
                  <tr>
                    <td className="px-5 py-5 text-slate-600 dark:text-slate-200" colSpan={5}>
                      No coaches yet.
                    </td>
                  </tr>
                ) : (
                  coaches.map((c) => (
                    <tr key={c.id} className="border-b border-slate-200/60 last:border-b-0 dark:border-slate-700">
                      <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">{c.name}</td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-200">{c.specialty}</td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-200">${c.pricePerHour}/hr</td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
                            c.active
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-red-200 bg-red-50 text-red-700"
                          )}
                        >
                          {c.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Button variant="secondary" size="sm" onClick={() => toggleActive(c)}>
                            {c.active ? (
                              <ToggleRight className="mr-2 h-4 w-4" />
                            ) : (
                              <ToggleLeft className="mr-2 h-4 w-4" />
                            )}
                            Toggle
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => remove(c.id)}>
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

