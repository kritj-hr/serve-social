import { prisma } from "@/lib/database/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const member = await prisma.member.findUnique({
      where: { id: params.id }
    });

    if (!member) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    const activities = await prisma.activity.findMany({
      orderBy: [{ date: "asc" }, { time: "asc" }],
      take: 3
    });

    // Filter activities that the member is registered for
    const activityRegistrations = await prisma.activityRegistration.findMany({
      where: { memberId: params.id },
      include: {
        activity: true
      }
    });

    const upcomingActivities = activities.filter(activity => 
      activityRegistrations.some(reg => reg.activityId === activity.id)
    );

    return NextResponse.json({ activities: upcomingActivities });
  } catch (error) {
    console.error("Error fetching upcoming activities:", error);
    return NextResponse.json({ error: "Failed to fetch activities" }, { status: 500 });
  }
}
