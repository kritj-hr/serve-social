"use client";

import * as React from "react";
import { Plus, Trash2, Edit, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils/cn";

type Activity = {
  id: string;
  title: string;
  description: string;
  date: Date;
  time: string;
  endTime: string;
  coach: string;
  maxParticipants: number;
  image: string | null;
  active: boolean;
  _count?: {
    registrations: number;
  };
};

export function ActivityManager({ initial }: { initial: Activity[] }) {
  const [activities, setActivities] = React.useState<Activity[]>(initial);
  const [creating, setCreating] = React.useState(false);
  const [editing, setEditing] = React.useState<Activity | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const [draft, setDraft] = React.useState({
    title: "",
    description: "",
    date: "",
    time: "",
    endTime: "",
    coach: "",
    maxParticipants: 8,
    image: "",
    active: true as Activity["active"]
  });

  async function refresh() {
    const res = await fetch("/api/activities", { cache: "no-store" });
    const json = await res.json();
    setActivities(json.activities || []);
  }

  async function create() {
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: draft.title,
          description: draft.description,
          date: draft.date,
          time: draft.time,
          endTime: draft.endTime,
          coach: draft.coach,
          maxParticipants: Number(draft.maxParticipants) || 8,
          image: draft.image || null,
          active: draft.active
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Create failed");
      setDraft({
        title: "",
        description: "",
        date: "",
        time: "",
        endTime: "",
        coach: "",
        maxParticipants: 8,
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
      const res = await fetch(`/api/activities/${editing.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: draft.title,
          description: draft.description,
          date: draft.date,
          time: draft.time,
          endTime: draft.endTime,
          coach: draft.coach,
          maxParticipants: Number(draft.maxParticipants) || 8,
          image: draft.image || null,
          active: draft.active
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Update failed");
      setEditing(null);
      setDraft({
        title: "",
        description: "",
        date: "",
        time: "",
        endTime: "",
        coach: "",
        maxParticipants: 8,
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

  async function toggleStatus(a: Activity) {
    const next = !a.active;
    await fetch(`/api/activities/${a.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ active: next })
    });
    await refresh();
  }

  async function remove(id: string) {
    if (!confirm("Delete this activity?")) return;
    await fetch(`/api/activities/${id}`, { method: "DELETE" });
    await refresh();
  }

  function startEdit(a: Activity) {
    setEditing(a);
    setDraft({
      title: a.title,
      description: a.description,
      date: a.date ? new Date(a.date).toISOString().slice(0, 10) : "",
      time: a.time,
      endTime: a.endTime,
      coach: a.coach,
      maxParticipants: a.maxParticipants,
      image: a.image || "",
      active: a.active
    });
  }

  function cancelEdit() {
    setEditing(null);
    setDraft({
      title: "",
      description: "",
      date: "",
      time: "",
      endTime: "",
      coach: "",
      maxParticipants: 8,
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
          <CardTitle>{editing ? "Edit Activity" : "Create Activity"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <label className="block md:col-span-2">
            <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Title</div>
              <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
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
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Activity Date</div>
              <Input 
                type="date" 
                value={draft.date} 
                onChange={(e) => setDraft({ ...draft, date: e.target.value })} 
              />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Start Time</div>
              <Input 
                type="time" 
                value={draft.time} 
                onChange={(e) => setDraft({ ...draft, time: e.target.value })} 
              />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">End Time</div>
              <Input 
                type="time" 
                value={draft.endTime} 
                onChange={(e) => setDraft({ ...draft, endTime: e.target.value })} 
              />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Coach Name</div>
              <Input value={draft.coach} onChange={(e) => setDraft({ ...draft, coach: e.target.value })} />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Max Participants</div>
              <Input
                type="number"
                value={draft.maxParticipants}
                onChange={(e) => setDraft({ ...draft, maxParticipants: Number(e.target.value) })}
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
                <Button onClick={update} disabled={creating || !draft.title.trim()}>
                  <Edit className="mr-2 h-4 w-4" />
                  Update
                </Button>
              </>
            ) : (
              <Button onClick={create} disabled={creating || !draft.title.trim()}>
                <Plus className="mr-2 h-4 w-4" />
                Create
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Activities</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200/70 bg-slate-50/80 text-left text-xs font-semibold text-slate-600 dark:bg-[#020617] dark:text-white/80">
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Coach</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Time</th>
                  <th className="px-5 py-3">Participants</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activities.length === 0 ? (
                  <tr>
                    <td className="px-5 py-5 text-slate-600 dark:text-slate-200" colSpan={8}>
                      No activities yet.
                    </td>
                  </tr>
                ) : (
                  activities.map((a) => (
                    <tr key={a.id} className="border-b border-slate-200/60 last:border-b-0 dark:border-slate-700">
                      <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">{a.title}</td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-200">{a.coach}</td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-200">
                        {a.date ? new Date(a.date).toLocaleDateString() : "-"}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-200">{a.time}</td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-200">
                        <div className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          <span>{a._count?.registrations || 0}/{a.maxParticipants}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
                            a.active
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-orange-200 bg-orange-50 text-orange-700"
                          )}
                        >
                          {a.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => startEdit(a)}
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => toggleStatus(a)}
                          >
                            {a.active ? "Disable" : "Enable"}
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => remove(a.id)}>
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
