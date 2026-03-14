"use client";

import * as React from "react";
import { Copy, UploadCloud, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { BookingSummaryCard } from "@/components/booking/BookingSummaryCard";

type Props = {
  bookingId: string;
  court: { name: string; type: string; pricePerHour: number };
  coach?: { name: string; pricePerHour: number } | null;
  date: string;
  startTime: string;
  duration: number;
  totalAmount: number;
};

export function PaymentSection({
  bookingId,
  court,
  coach,
  date,
  startTime,
  duration,
  totalAmount
}: Props) {
  const [copyDone, setCopyDone] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const bankName = "SCB";
  const accountName = "Serve & Social";
  const accountNumber = "123-456-7890";

  async function copyAccount() {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopyDone(true);
      setTimeout(() => setCopyDone(false), 2000);
    } catch {
      setCopyDone(false);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setError(null);
    setMessage(null);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) {
        setError("Could not read file.");
        return;
      }
      setPreviewUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmitSlip() {
    if (!previewUrl) return;
    setUploading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          status: "PAYMENT_UPLOADED",
          paymentSlipUrl: previewUrl,
          paymentUploadedAt: new Date().toISOString()
        })
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json?.error || "Upload failed");
      }
      setMessage("Payment slip uploaded. Awaiting admin approval.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>Booking submitted</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm text-slate-700">
            Booking reference: <span className="font-semibold">{bookingId}</span>
          </div>
          <BookingSummaryCard
            court={{
              id: "",
              name: court.name,
              image: null,
              type: court.type,
              pricePerHour: court.pricePerHour,
              status: "AVAILABLE"
            }}
            coach={
              coach
                ? {
                    id: "",
                    name: coach.name,
                    photo: null,
                    specialty: "",
                    pricePerHour: coach.pricePerHour,
                    active: true
                  }
                : undefined
            }
            date={date}
            startTime={startTime}
            duration={duration}
            totalPrice={totalAmount}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-sm text-slate-800">
            Please transfer{" "}
            <span className="font-semibold">
              {(Number(totalAmount) || 0).toLocaleString("th-TH", { style: "currency", currency: "THB" })}
            </span>{" "}
            to the bank account below, then upload your payment slip.
          </div>

          <div className="space-y-2 text-sm">
            <div>
              <div className="text-xs font-semibold text-slate-500">Bank</div>
              <div className="text-sm font-semibold text-slate-900">{bankName}</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">Account name</div>
              <div className="text-sm font-semibold text-slate-900">{accountName}</div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-slate-500">Account number</div>
                <div className="text-base font-semibold text-slate-900 tracking-wide">
                  {accountNumber}
                </div>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={copyAccount}
                className="shrink-0"
              >
                <Copy className="mr-2 h-4 w-4" />
                {copyDone ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-sm font-semibold text-slate-900">Upload payment slip</div>
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Payment slip preview"
                className="h-32 w-full max-w-xs rounded-2xl border border-slate-200 object-cover"
              />
            ) : null}
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/80 px-4 py-6 text-center text-sm text-slate-600">
              <UploadCloud className="h-6 w-6 text-slate-500" />
              <span>{fileName || "Choose image"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
            <Button
              type="button"
              size="md"
              onClick={handleSubmitSlip}
              disabled={!previewUrl || uploading}
            >
              Submit payment slip
            </Button>
          </div>

          {message ? (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              <span>{message}</span>
            </div>
          ) : null}
          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {error}
            </div>
          ) : null}

          {uploading && (
            <div className="text-xs text-slate-600">Uploading slip… please wait.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

