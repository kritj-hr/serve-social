"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Calendar, Trophy, Gift, User, Phone, Mail, Star } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Member = {
  id: string;
  name: string;
  firstName: string | null;
  lastName: string | null;
  phone: string;
  email: string | null;
  points: number;
  createdAt: Date;
  _count: {
    bookings: number;
    activityRegistrations: number;
    rewardRedemptions: number;
  };
  bookings: Array<{
    id: string;
    date: Date;
    startTime: string;
    court: {
      name: string;
    };
    status: string;
  }>;
  activityRegistrations: Array<{
    id: string;
    activity: {
      title: string;
      date: Date;
      time: string;
    };
    createdAt: Date;
  }>;
  rewardRedemptions: Array<{
    id: string;
    reward: {
      name: string;
      pointsRequired: number;
    };
    createdAt: Date;
  }>;
};

type MemberDetailModalProps = {
  member: Member | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
};

export function MemberDetailModal({ member, isOpen, onClose, onEdit }: MemberDetailModalProps) {
  if (!member || !isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50" 
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Modal */}
      <div className="relative w-full mx-4 max-w-4xl max-h-[90vh] overflow-y-auto">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Member Details</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
              >
                ×
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Member Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-brand-100 flex items-center justify-center">
                    <User className="h-6 w-6 text-brand-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {member.firstName || member.name}
                    </h3>
                    <p className="text-sm text-slate-600">ID: {member.id.slice(-8)}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span className="text-sm text-slate-700">{member.phone}</span>
                  </div>
                  
                  {member.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-700">{member.email}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <span className="text-sm text-slate-700">
                      Joined: {member.createdAt ? new Date(member.createdAt).toLocaleDateString() : "-"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-gradient-to-br from-brand-600 to-brand-700 text-white rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-white/80">Loyalty Points</span>
                    <Star className="h-5 w-5 text-white/60" />
                  </div>
                  <div className="text-3xl font-bold">{Math.round(Number(member.points) || 0)}</div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-slate-50 rounded-lg p-3">
                    <div className="text-lg font-semibold text-slate-900">
                      {member._count.bookings}
                    </div>
                    <div className="text-xs text-slate-600">Bookings</div>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <div className="text-lg font-semibold text-slate-900">
                      {member._count.activityRegistrations}
                    </div>
                    <div className="text-xs text-slate-600">Activities</div>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <div className="text-lg font-semibold text-slate-900">
                      {member._count.rewardRedemptions}
                    </div>
                    <div className="text-xs text-slate-600">Rewards</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <Button onClick={onEdit} className="flex-1">
                Edit Member
              </Button>
              <Button variant="secondary" onClick={onClose} className="flex-1">
                Close
              </Button>
            </div>

            {/* Recent Activity */}
            <div className="space-y-4">
              <h4 className="font-semibold text-slate-900">Recent Activity</h4>
              
              {/* Recent Bookings */}
              {member.bookings.length > 0 && (
                <div className="space-y-2">
                  <h5 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Recent Bookings
                  </h5>
                  <div className="space-y-2">
                    {member.bookings.slice(0, 3).map((booking) => (
                      <div key={booking.id} className="bg-slate-50 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium text-slate-900">{booking.court.name}</div>
                            <div className="text-xs text-slate-600">
                              {booking.date ? new Date(booking.date).toLocaleDateString() : "-"} • {booking.startTime}
                            </div>
                          </div>
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
                              booking.status === "CONFIRMED"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-orange-200 bg-orange-50 text-orange-700"
                            )}
                          >
                            {booking.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Activity Registrations */}
              {member.activityRegistrations.length > 0 && (
                <div className="space-y-2">
                  <h5 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <Trophy className="h-4 w-4" />
                    Recent Activities
                  </h5>
                  <div className="space-y-2">
                    {member.activityRegistrations.slice(0, 3).map((registration) => (
                      <div key={registration.id} className="bg-slate-50 rounded-lg p-3">
                        <div className="font-medium text-slate-900">{registration.activity.title}</div>
                        <div className="text-xs text-slate-600">
                          {registration.activity.date ? new Date(registration.activity.date).toLocaleDateString() : "-"} • {registration.activity.time}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Reward Redemptions */}
              {member.rewardRedemptions.length > 0 && (
                <div className="space-y-2">
                  <h5 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <Gift className="h-4 w-4" />
                    Recent Rewards
                  </h5>
                  <div className="space-y-2">
                    {member.rewardRedemptions.slice(0, 3).map((redemption) => (
                      <div key={redemption.id} className="bg-slate-50 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium text-slate-900">{redemption.reward.name}</div>
                            <div className="text-xs text-slate-600">
                              {(Number(redemption.reward.pointsRequired) || 0)} points • 
                              {redemption.createdAt ? new Date(redemption.createdAt).toLocaleDateString() : "-"}
                            </div>
                          </div>
                          <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                            Redeemed
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
