"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ConfirmModal } from "@/components/ui/Modal";

type Member = {
  id: string;
  name: string;
  firstName: string | null;
  lastName: string | null;
  phone: string;
  email: string | null;
  points: number;
};

type MemberEditModalProps = {
  member: Member | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Member>) => void;
  loading?: boolean;
};

export function MemberEditModal({ member, isOpen, onClose, onSubmit, loading }: MemberEditModalProps) {
  const [formData, setFormData] = React.useState({
    firstName: member?.firstName || "",
    lastName: member?.lastName || "",
    phone: member?.phone || "",
    email: member?.email || "",
    points: member?.points || 0
  });

  const [showPointsConfirm, setShowPointsConfirm] = React.useState(false);
  const [pendingPoints, setPendingPoints] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (member) {
      setFormData({
        firstName: member.firstName || "",
        lastName: member.lastName || "",
        phone: member.phone,
        email: member.email || "",
        points: member.points
      });
    }
  }, [member]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if points are being changed
    if (member && formData.points !== member.points) {
      setPendingPoints(formData.points);
      setShowPointsConfirm(true);
    } else {
      onSubmit(formData);
    }
  };

  const handlePointsConfirm = () => {
    setShowPointsConfirm(false);
    onSubmit(formData);
    setPendingPoints(null);
  };

  if (!member || !isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-black/50" 
          onClick={onClose}
          aria-hidden="true"
        />
        
        {/* Modal */}
        <div className="relative w-full mx-4 max-w-md">
          <div className="bg-white rounded-xl shadow-xl overflow-hidden">
            <div className="bg-white px-6 py-4 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Edit Member</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                >
                  ×
                </Button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    First Name
                  </label>
                  <Input
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="Enter first name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Last Name
                  </label>
                  <Input
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Enter last name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Phone
                  </label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Email
                  </label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Enter email (optional)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Loyalty Points
                  </label>
                  <Input
                    type="number"
                    value={formData.points}
                    onChange={(e) => setFormData({ ...formData, points: Number(e.target.value) || 0 })}
                    placeholder="Enter points"
                    min="0"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Current: {Math.round(Number(member.points) || 0)} points
                  </p>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={onClose}
                  disabled={loading}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading || !formData.phone.trim()}
                  className="flex-1"
                >
                  {loading ? "Saving..." : "Update"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Points Confirmation Modal */}
      <ConfirmModal
        isOpen={showPointsConfirm}
        onClose={() => {
          setShowPointsConfirm(false);
          setPendingPoints(null);
        }}
        onConfirm={handlePointsConfirm}
        title="Confirm Points Change"
        message={
          `You are about to change this member's points balance from ${Math.round(Number(member.points) || 0)} to ${Math.round(Number(pendingPoints) || 0)}. ` +
          `This may affect their ability to redeem loyalty rewards. ` +
          `Do you want to continue?`
        }
        confirmText="Confirm Update"
        loading={loading}
      />
    </>
  );
}
