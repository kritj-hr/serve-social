"use client";

import * as React from "react";
import { Gift, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

type RewardCardProps = {
  reward: {
    id: string;
    name: string;
    description: string;
    pointsRequired: number;
    image: string | null;
    active: boolean;
  };
  memberPoints: number;
  onRedeem: (rewardId: string) => void;
  loading?: boolean;
};

export function RewardCard({ reward, memberPoints, onRedeem, loading }: RewardCardProps) {
  const canRedeem = (Number(memberPoints) || 0) >= (Number(reward.pointsRequired) || 0) && reward.active;
  
  return (
    <div className={cn(
      "overflow-hidden rounded-lg bg-[#1A1A1A] transition-colors hover:bg-[#252525]",
      !reward.active && "opacity-60"
    )}>
      <div className="aspect-video w-full overflow-hidden bg-[#0A0A0A]">
        {reward.image ? (
          <img
            src={reward.image}
            alt={reward.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Gift className="h-12 w-12 text-[#707070]" />
          </div>
        )}
      </div>
      
      <div className="p-5">
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-[#F5F5F5]">{reward.name}</h3>
            <p className="text-sm text-[#A0A0A0] mt-2">{reward.description}</p>
          </div>
          
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-[#FBBF24] fill-[#FBBF24]" />
              <span className="text-sm font-semibold text-[#FBBF24]">
                {(Number(reward.pointsRequired) || 0)} points
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              {!reward.active && (
                <span className="text-xs text-[#707070]">Inactive</span>
              )}
              <Button
                size="sm"
                disabled={!canRedeem || loading}
                onClick={() => onRedeem(reward.id)}
                className={canRedeem 
                  ? "bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0" 
                  : "bg-[#252525] text-[#707070] border-0"
                }
              >
                {loading ? "Redeeming..." : "Redeem"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
