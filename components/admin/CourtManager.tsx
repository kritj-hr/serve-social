"use client";

import * as React from "react";
import { Plus, Trash2, Wrench } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils/cn";

type Court = {
  id: string;
  name: string;
  image: string | null;
  type: string;
  pricePerHour: number;
  status: "AVAILABLE" | "MAINTENANCE";
};

export function CourtManager({ initial }: { initial: Court[] }) {
  const [courts, setCourts] = React.useState<Court[]>(initial);
  const [creating, setCreating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [draft, setDraft] = React.useState({
    name: "",
    image: "",
    type: "Hard",
    pricePerHour: 40,
    status: "AVAILABLE" as Court["status"]
  });

  async function refresh() {
    const res = await fetch("/api/courts", { cache: "no-store" });
    const json = await res.json();
    setCourts(json.courts || []);
  }

  async function create() {
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/courts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: draft.name,
          image: draft.image,
          type: draft.type,
          pricePerHour: Number(draft.pricePerHour),
          status: draft.status
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Create failed");
      setDraft((d) => ({ ...d, name: "", image: "" }));
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setCreating(false);
    }
  }

  async function toggleStatus(c: Court) {
    const next = c.status === "AVAILABLE" ? "MAINTENANCE" : "AVAILABLE";
    await fetch(`/api/courts/${c.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: next })
    });
    await refresh();
  }

  async function remove(id: string) {
    if (!confirm("Delete this court?")) return;
    await fetch(`/api/courts/${id}`, { method: "DELETE" });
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
          <CardTitle>Create court</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
            <label className="block lg:col-span-2">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Name</div>
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </label>
            <label className="block lg:col-span-2">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Image URL</div>
              <Input value={draft.image} onChange={(e) => setDraft({ ...draft, image: e.target.value })} />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Type</div>
              <Input value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })} />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Price / hour</div>
              <Input
                type="number"
                value={draft.pricePerHour}
                onChange={(e) => setDraft({ ...draft, pricePerHour: Number(e.target.value) })}
              />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Status</div>
              <select
                value={draft.status}
                onChange={(e) => setDraft({ ...draft, status: e.target.value as Court["status"] })}
                className="h-12 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              >
                <option value="AVAILABLE">Available</option>
                <option value="MAINTENANCE">Maintenance</option>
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
          <CardTitle>Courts</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200/70 bg-slate-50/80 text-left text-xs font-semibold text-slate-600 dark:bg-[#020617] dark:text-white/80">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {courts.length === 0 ? (
                  <tr>
                    <td className="px-5 py-5 text-slate-600 dark:text-slate-200" colSpan={5}>
                      No courts yet.
                    </td>
                  </tr>
                ) : (
                  courts.map((c) => (
                    <tr key={c.id} className="border-b border-slate-200/60 last:border-b-0 dark:border-slate-700">
                      <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">{c.name}</td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-200">{c.type}</td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-200">${c.pricePerHour}/hr</td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
                            c.status === "AVAILABLE"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-orange-200 bg-orange-50 text-orange-700"
                          )}
                        >
                          {c.status === "AVAILABLE" ? "Available" : "Maintenance"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => toggleStatus(c)}
                          >
                            <Wrench className="mr-2 h-4 w-4" />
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

