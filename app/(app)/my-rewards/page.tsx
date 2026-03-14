import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/database/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Gift, Clock, CheckCircle, Circle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MyRewardsPage() {
  const memberId = cookies().get("memberId")?.value;
  if (!memberId) redirect("/login");

  const [member, redemptions] = await Promise.all([
    prisma.member.findUnique({ where: { id: memberId } }),
    prisma.rewardRedemption.findMany({
      where: { memberId },
      include: {
        reward: {
          select: {
            id: true,
            name: true,
            description: true,
            pointsRequired: true,
            image: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    })
  ]);

  if (!member) redirect("/login");

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "claimed":
        return <Circle className="h-4 w-4 text-blue-500" />;
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      default:
        return <Circle className="h-4 w-4 text-slate-400" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Pending";
      case "claimed":
        return "Claimed";
      case "completed":
        return "Completed";
      default:
        return status;
    }
  };

  return (
    <div className="max-w-md mx-auto px-16 py-24 space-y-24">
      <div className="mb-24">
        <h1 className="text-2xl font-semibold text-slate-900">My Rewards</h1>
        <p className="text-sm text-slate-600 mt-1">
          View your reward redemption history
        </p>
      </div>

      <div className="grid grid-cols-1 gap-16">
        {redemptions.length === 0 ? (
          <Card className="bg-white shadow-sm">
            <CardContent className="p-5 text-center">
              <Gift className="h-12 w-12 text-slate-400 mx-auto mb-3" />
              <div className="text-sm text-slate-600">No rewards redeemed yet.</div>
              <div className="text-xs text-slate-500 mt-1">
                Start earning points by booking courts and joining activities!
              </div>
            </CardContent>
          </Card>
        ) : (
          redemptions.map((redemption) => (
            <Card key={redemption.id} className="bg-white shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="h-16 w-16 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                    {redemption.reward.image ? (
                      <img
                        src={redemption.reward.image}
                        alt={redemption.reward.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Gift className="h-8 w-8 text-slate-400" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-900 truncate">
                          {redemption.reward.name}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                          {redemption.reward.description}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                          <span>Points: {redemption.reward.pointsRequired}</span>
                          <span>
                            Redeemed: {redemption.createdAt ? new Date(redemption.createdAt).toLocaleDateString() : "-"}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-1">
                          <Gift className="h-4 w-4 text-green-500" />
                          <span className="text-sm font-medium text-slate-900">
                            Redeemed
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
