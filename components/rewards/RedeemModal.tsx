"use client";

import * as React from "react";
import { Star, Gift, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

type RedeemModalProps = {
  reward: {
    id: string;
    name: string;
    description: string;
    pointsRequired: number;
    image: string | null;
  } | null;
  memberPoints: number;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading?: boolean;
};

export function RedeemModal({ 
  reward, 
  memberPoints, 
  isOpen, 
  onClose, 
  onConfirm, 
  loading 
}: RedeemModalProps) {
  if (!reward || !isOpen) return null;

  const hasEnoughPoints = (Number(memberPoints) || 0) >= (Number(reward.pointsRequired) || 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="mx-4 max-w-md w-full bg-[#1A1A1A] rounded-lg border border-[#252525] p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-[#F5F5F5]">Confirm Reward Redemption</h3>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-2 rounded-lg hover:bg-[#252525] transition-colors"
          >
            <X className="h-5 w-5 text-[#707070]" />
          </button>
        </div>
        
        <div className="space-y-5">
          {!hasEnoughPoints ? (
            <div className="rounded-lg border border-[#B22222]/30 bg-[#B22222]/10 p-4">
              <p className="text-sm text-[#B22222]">
                You don't have enough points to redeem this reward.
              </p>
              <p className="text-xs text-[#B22222]/70 mt-2">
                Required: {reward.pointsRequired} points | Available: {memberPoints} points
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-lg overflow-hidden bg-[#0A0A0A] flex-shrink-0">
                  {reward.image ? (
                    <img
                      src={reward.image}
                      alt={reward.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Gift className="h-8 w-8 text-[#707070]" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <h4 className="font-semibold text-[#F5F5F5]">{reward.name}</h4>
                  <p className="text-sm text-[#A0A0A0] mt-1">{reward.description}</p>
                </div>
              </div>
              
              <div className="rounded-lg border border-[#252525] bg-[#0A0A0A] p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#A0A0A0]">Points Required</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Star className="h-4 w-4 text-[#FBBF24] fill-[#FBBF24]" />
                      <span className="text-lg font-bold text-[#FBBF24]">
                        {(Number(reward.pointsRequired) || 0)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-sm font-medium text-[#A0A0A0]">Your Points</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Star className="h-4 w-4 text-[#FBBF24] fill-[#FBBF24]" />
                      <span className="text-lg font-bold text-[#FBBF24]">
                        {(Number(memberPoints) || 0)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-3 pt-3 border-t border-[#252525]">
                  <p className="text-xs text-[#707070]">
                    After redemption: {(Number(memberPoints) || 0) - (Number(reward.pointsRequired) || 0)} points remaining
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3 pt-2">
                <Button
                  variant="secondary"
                  onClick={onClose}
                  disabled={loading}
                  className="flex-1 bg-[#252525] hover:bg-[#333333] text-[#F5F5F5] border-0"
                >
                  Cancel
                </Button>
                <Button
                  onClick={onConfirm}
                  disabled={loading}
                  className="flex-1 bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0 font-semibold"
                >
                  {loading ? "Confirming..." : "Confirm Redeem"}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
