"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { X } from "lucide-react";

export function ActivityRegisterButton({ activityId, activity }: { 
  activityId: string;
  activity: {
    title: string;
    date: string | null;
    time: string;
    coach: string;
  };
}) {
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [showModal, setShowModal] = React.useState(false);

  async function handleConfirm() {
    setLoading(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/activities/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ activityId })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Registration failed");
      setMessage("Registered. You earned 50 points.");
      setShowModal(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  function handleClick() {
    setShowModal(true);
  }

  function handleCancel() {
    setShowModal(false);
  }

  return (
    <>
      <div className="space-y-2">
        <Button 
          size="sm" 
          onClick={handleClick} 
          disabled={loading}
          className="bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0 font-semibold px-6"
        >
          {loading ? "Registering…" : "Register"}
        </Button>
        {message ? <div className="text-xs text-[#34D399]">{message}</div> : null}
        {error ? <div className="text-xs text-[#B22222]">{error}</div> : null}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[2000]">
          <div className="bg-[#1A1A1A] rounded-lg p-6 w-[90%] max-w-[380px] border border-[#252525]">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-[#F5F5F5]">Confirm Registration</h3>
              <button
                onClick={handleCancel}
                className="p-2 rounded-lg hover:bg-[#252525] transition-colors"
              >
                <X className="h-5 w-5 text-[#707070]" />
              </button>
            </div>

            <p className="text-sm text-[#A0A0A0] mb-5">
              Are you sure you want to register for this activity?
            </p>

            <div className="bg-[#0A0A0A] rounded-lg p-5 mb-6">
              <div className="font-semibold text-[#F5F5F5] mb-3">{activity.title}</div>
              <div className="text-sm text-[#A0A0A0] space-y-2">
                <div>
                  {activity.date ? new Date(activity.date).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                  }) : 'No date'} • {activity.time}
                </div>
                <div>Coach: {activity.coach}</div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={handleCancel}
                disabled={loading}
                className="flex-1 bg-[#252525] hover:bg-[#333333] text-[#F5F5F5] border-0"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={loading}
                className="flex-1 bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0 font-semibold"
              >
                {loading ? "Registering…" : "Confirm"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

