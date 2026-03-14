import { Star } from "lucide-react";

export default function MemberCard({ member }: { member: any }) {

  const expiryDate = new Date(member.createdAt);
  expiryDate.setFullYear(expiryDate.getFullYear() + 1);

  return (
    <div className="w-full h-44 rounded-lg bg-[#B22222] relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#B22222] to-[#8B1A1A]" />

      <div className="relative h-full flex items-center justify-between p-8 text-[#F5F5F5]">

        <div className="space-y-2">
          <div className="text-sm font-medium text-[#F5F5F5]/80">Member Card</div>
          <div className="text-3xl font-bold">
            {member.firstName || member.name}
          </div>
          <div className="text-sm text-[#F5F5F5]/70">
            ID: {member.id.slice(-8)}
          </div>
        </div>

        <div className="text-right space-y-2">
          <div className="flex items-center justify-end gap-2">
            <Star className="h-6 w-6 text-amber-400"/>
            <span className="text-3xl font-bold">
              {Math.round(Number(member.points) || 0)}
            </span>
          </div>
          <div className="text-sm text-[#F5F5F5]/70">
            Points
          </div>
        </div>

      </div>
    </div>
  );
}
