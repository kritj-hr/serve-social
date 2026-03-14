import { prisma } from "@/lib/database/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Gift, Clock, CheckCircle, Circle, User } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const dynamic = "force-dynamic";

export default async function AdminRewardRedemptionsPage() {
  const redemptions = await prisma.rewardRedemption.findMany({
    include: {
      member: {
        select: {
          id: true,
          name: true,
          firstName: true,
          lastName: true,
          phone: true,
          email: true
        }
      },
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
  });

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "border-yellow-200 bg-yellow-50 text-yellow-700";
      case "claimed":
        return "border-blue-200 bg-blue-50 text-blue-700";
      case "completed":
        return "border-green-200 bg-green-50 text-green-700";
      default:
        return "border-slate-200 bg-slate-50 text-slate-700";
    }
  };

  async function updateStatus(redemptionId: string, status: string) {
    "use server";
    await prisma.rewardRedemption.update({
      where: { id: redemptionId },
      data: { status }
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-2xl font-semibold text-slate-900">Reward Redemptions</div>
        <div className="mt-1 text-sm text-slate-600">
          Manage and track reward fulfillment
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Redemptions</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200/70 bg-slate-50/80 text-left text-xs font-semibold text-slate-600">
                  <th className="px-5 py-3">Member</th>
                  <th className="px-5 py-3">Reward</th>
                  <th className="px-5 py-3">Points</th>
                  <th className="px-5 py-3">Redeemed Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {redemptions.length === 0 ? (
                  <tr>
                    <td className="px-5 py-5 text-slate-600" colSpan={6}>
                      No reward redemptions yet.
                    </td>
                  </tr>
                ) : (
                  redemptions.map((redemption) => (
                    <tr key={redemption.id} className="border-b border-slate-200/60 last:border-b-0">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-slate-400" />
                          <div>
                            <div className="font-semibold text-slate-900">
                              {redemption.member.firstName || redemption.member.name}
                            </div>
                            <div className="text-xs text-slate-600">
                              {redemption.member.phone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded overflow-hidden bg-slate-100 flex-shrink-0">
                            {redemption.reward.image ? (
                              <img
                                src={redemption.reward.image}
                                alt={redemption.reward.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                <Gift className="h-4 w-4 text-slate-400" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">
                              {redemption.reward.name}
                            </div>
                            <div className="text-xs text-slate-600 max-w-xs truncate">
                              {redemption.reward.description}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {redemption.reward.pointsRequired}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {redemption.createdAt ? new Date(redemption.createdAt).toLocaleDateString() : "-"}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
                            getStatusColor(redemption.status)
                          )}
                        >
                          {getStatusIcon(redemption.status)}
                          <span className="ml-1">{getStatusText(redemption.status)}</span>
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          {redemption.status === "pending" && (
                            <form action={updateStatus.bind(null, redemption.id, "claimed")}>
                              <Button variant="secondary" size="sm" type="submit">
                                Mark as Claimed
                              </Button>
                            </form>
                          )}
                          {redemption.status === "claimed" && (
                            <form action={updateStatus.bind(null, redemption.id, "completed")}>
                              <Button variant="primary" size="sm" type="submit">
                                Mark as Completed
                              </Button>
                            </form>
                          )}
                          {redemption.status === "completed" && (
                            <span className="text-xs text-slate-500">Completed</span>
                          )}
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
