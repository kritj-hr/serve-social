"use client";

import React from "react";
import { getSession, clearSession } from "@/lib/auth";

import MemberCard from "@/components/home/MemberCard";
import MenuGrid from "@/components/home/MenuGrid";
import UpcomingBookings from "@/components/home/UpcomingBookings";
import RecentBookings from "@/components/home/RecentBookings";
import UpcomingActivities from "@/components/home/UpcomingActivities";
import RewardsPreview from "@/components/home/RewardsPreview";

export default function HomePage() {
  const [member, setMember] = React.useState<any>(null);
  const [upcomingBookings, setUpcomingBookings] = React.useState<any[]>([]);
  const [upcomingActivities, setUpcomingActivities] = React.useState<any[]>([]);
  const [rewards, setRewards] = React.useState<any[]>([]);
  const [recentBookings, setRecentBookings] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const session = getSession();

    if (!session || !session.member) {
      window.location.href = "/login";
      return;
    }

    setMember(session.member);

    const fetchData = async () => {
      console.log("Starting fetch for member:", session.member.id);
      
      // Fetch each API separately with error handling
      const fetchMember = fetch(`/api/member/${session.member.id}`).then(r => r.json()).catch(e => ({ error: e.message }));
      const fetchBookings = fetch(`/api/member/${session.member.id}/upcoming-bookings`).then(r => r.json()).catch(e => ({ bookings: [] }));
      const fetchActivities = fetch(`/api/member/${session.member.id}/upcoming-activities`).then(r => r.json()).catch(e => ({ activities: [] }));
      const fetchRewards = fetch(`/api/rewards`).then(r => r.json()).catch(e => ({ rewards: [] }));
      const fetchRecent = fetch(`/api/member/${session.member.id}/recent-bookings`).then(r => r.json()).catch(e => ({ bookings: [] }));

      const [memberData, upcomingBookingsData, upcomingActivitiesData, rewardsData, recentBookingsData] = 
        await Promise.all([fetchMember, fetchBookings, fetchActivities, fetchRewards, fetchRecent]);

      console.log("Data loaded:", { memberData, upcomingBookingsData, upcomingActivitiesData, rewardsData, recentBookingsData });

      setMember(memberData.member || session.member);
      setUpcomingBookings(upcomingBookingsData.bookings || []);
      setUpcomingActivities(upcomingActivitiesData.activities || []);
      setRewards(rewardsData.rewards || []);
      setRecentBookings(recentBookingsData.bookings || []);
      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark text-secondary">
        Loading...
      </div>
    );
  }

  if (!member) return null;

  return (
    <div className="min-h-screen bg-dark p-5 pb-24 space-y-5 text-primary">
      <MemberCard member={member} />

      <MenuGrid />

      <UpcomingBookings bookings={upcomingBookings} />

      <RecentBookings bookings={recentBookings} />

      <UpcomingActivities activities={upcomingActivities} />

      <RewardsPreview member={member} rewards={rewards} />
    </div>
  );
}
