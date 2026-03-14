"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";

export function RewardRedeemButton({
  rewardId,
  disabled
}: {
  rewardId: string;
  disabled?: boolean;
}) {
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handleClick() {
    setLoading(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/rewards/redeem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ rewardId })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Redemption failed");
      setMessage("Reward redeemed!");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Redemption failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-1">
      <Button
        size="sm"
        onClick={handleClick}
        disabled={disabled || loading}
      >
        {loading ? "Redeeming…" : "Redeem"}
      </Button>
      {message ? <div className="text-xs text-emerald-700">{message}</div> : null}
      {error ? <div className="text-xs text-red-700">{error}</div> : null}
    </div>
  );
}

