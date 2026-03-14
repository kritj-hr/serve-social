import { prisma } from "@/lib/database/prisma";
import { MembersPageClient } from "@/components/admin/MembersPageClient";

export const dynamic = "force-dynamic";

export default async function AdminMembersPage() {
  const members = await prisma.member.findMany({
    include: {
      _count: {
        select: {
          bookings: true,
          activityRegistrations: true,
          rewardRedemptions: true
        }
      },
      bookings: {
        take: 5,
        orderBy: { date: "desc" },
        include: {
          court: {
            select: { name: true }
          }
        }
      },
      activityRegistrations: {
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          activity: {
            select: {
              title: true,
              date: true,
              time: true
            }
          }
        }
      },
      rewardRedemptions: {
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          createdAt: true,
          reward: {
            select: {
              name: true,
              pointsRequired: true
            }
          }
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return <MembersPageClient members={members} />;
}

