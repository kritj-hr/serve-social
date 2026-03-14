"use client";

import * as React from "react";
import { XCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

type Booking = {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  duration: number;
  status: "PENDING" | "PAYMENT_UPLOADED" | "APPROVED" | "REJECTED";
  totalAmount: number | null;
  paymentSlipUrl?: string | null;
  member: { name: string; phone: string; email: string | null };
  court: { name: string };
  coach: { name: string } | null;
};

type Court = { id: string; name: string };

export function BookingsManager({ initial, courts }: { initial: Booking[]; courts: Court[] }) {
  const [rows, setRows] = React.useState<Booking[]>(initial);
  const [filterDate, setFilterDate] = React.useState<string>("");
  const [filterCourtId, setFilterCourtId] = React.useState<string>("");
  const [loading, setLoading] = React.useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterDate) params.set("date", filterDate);
      if (filterCourtId) params.set("courtId", filterCourtId);
      const res = await fetch(`/api/bookings?${params.toString()}`, { cache: "no-store" });
      const json = await res.json();
      setRows((json.bookings || []).map(mapBooking));
    } finally {
      setLoading(false);
    }
  }

  async function cancel(id: string) {
    if (!confirm("Reject this booking?")) return;
    await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "REJECTED" })
    });
    await refresh();
  }

  async function approve(id: string) {
    await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "APPROVED" })
    });
    await refresh();
  }

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 md:flex-row md:items-end">
          <label className="block">
            <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Date</div>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 md:w-56"
            />
          </label>
          <label className="block">
            <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-200">Court</div>
            <select
              value={filterCourtId}
              onChange={(e) => setFilterCourtId(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm font-semibold text-slate-900 shadow-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 md:w-72"
            >
              <option value="">All courts</option>
              {courts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <Button variant="secondary" onClick={refresh} disabled={loading}>
            {loading ? "Loading…" : "Apply"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bookings</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200/70 bg-slate-50/80 text-left text-xs font-semibold text-slate-600 dark:bg-[#020617] dark:text-white/80">
                  <th className="px-5 py-3">Booking ID</th>
                  <th className="px-5 py-3">Member</th>
                  <th className="px-5 py-3">Court</th>
                  <th className="px-5 py-3">Coach</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Time</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Slip</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td className="px-5 py-5 text-slate-600 dark:text-slate-200" colSpan={8}>
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  rows.map((b) => (
                    <tr key={b.id} className="border-b border-slate-200/60 last:border-b-0 dark:border-slate-700">
                      <td className="px-5 py-4 font-mono text-xs text-slate-700 dark:text-slate-200">{b.id}</td>
                      <td className="px-5 py-4 text-slate-900 dark:text-white">{b.member.name}</td>
                      <td className="px-5 py-4 text-slate-900 dark:text-white">{b.court.name}</td>
                      <td className="px-5 py-4 text-slate-900 dark:text-white">{b.coach?.name || "—"}</td>
                      <td className="px-5 py-4 text-slate-900 dark:text-white">{b.date}</td>
                      <td className="px-5 py-4 text-slate-900 dark:text-white">{b.startTime}</td>
                      <td className="px-5 py-4 text-slate-900 dark:text-white">
                        {b.totalAmount != null ? `$${b.totalAmount}` : "—"}
                      </td>
                      <td className="px-5 py-4">
                        {b.paymentSlipUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={b.paymentSlipUrl}
                            alt="Payment slip"
                            className="h-10 w-16 rounded object-cover border border-slate-200"
                          />
                        ) : (
                          <span className="text-xs text-slate-500 dark:text-slate-300">No slip</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          variant={
                            b.status === "PENDING"
                              ? "pending"
                              : b.status === "PAYMENT_UPLOADED" || b.status === "APPROVED"
                                ? "confirmed"
                                : "cancelled"
                          }
                        >
                          {b.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => approve(b.id)}
                            disabled={b.status !== "PAYMENT_UPLOADED"}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => cancel(b.id)}
                            disabled={b.status === "REJECTED"}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Reject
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

function mapBooking(b: any): Booking {
  return {
    id: b.id,
    date: typeof b.date === "string" ? b.date.slice(0, 10) : new Date(b.date).toISOString().slice(0, 10),
    startTime: b.startTime,
    duration: b.duration,
    status: b.status,
    totalPrice: b.totalPrice,
    member: b.member,
    court: b.court,
    coach: b.coach
  };
}

