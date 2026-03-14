"use client";

import React from "react";
import { getSession } from "@/lib/auth";
import { Ticket, Copy, Clock, Tag, Check } from "lucide-react";

interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discount: number;
  discountType: string;
  minOrder: number;
  maxDiscount: number | null;
  endDate: string;
  perUserLimit: number;
  myUsageCount: number;
}

export default function CouponsPage() {
  const [member, setMember] = React.useState<any>(null);
  const [coupons, setCoupons] = React.useState<Coupon[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  React.useEffect(() => {
    const session = getSession();
    if (!session?.member) {
      window.location.href = "/login";
      return;
    }
    setMember(session.member);
    fetchCoupons();
  }, []);

  async function fetchCoupons() {
    try {
      const res = await fetch("/api/member/coupons");
      const data = await res.json();
      setCoupons(data.coupons || []);
    } catch (error) {
      console.error("Error fetching coupons:", error);
    } finally {
      setLoading(false);
    }
  }

  function copyCode(code: string) {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  }

  function formatDiscount(coupon: Coupon) {
    if (coupon.discountType === "percentage") {
      return `${coupon.discount}% OFF`;
    }
    return `${coupon.discount} pts OFF`;
  }

  function formatMinOrder(minOrder: number) {
    if (minOrder === 0) return "No minimum";
    return `Min. ${minOrder} pts`;
  }

  function getDaysLeft(endDate: string) {
    const days = Math.ceil((new Date(endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (days <= 0) return "Expired";
    if (days === 1) return "Expires today";
    return `${days} days left`;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-[#A0A0A0]">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#0A0A0A]/80 backdrop-blur border-b border-[#252525]">
        <div className="max-w-lg mx-auto px-5 py-4">
          <h1 className="text-xl font-semibold text-[#F5F5F5]">My Coupons</h1>
          <p className="text-sm text-[#A0A0A0] mt-1">Available coupons for you</p>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-5 py-4 space-y-4">
        {coupons.length === 0 ? (
          <div className="text-center py-12">
            <Ticket className="h-16 w-16 text-[#707070] mx-auto mb-4" />
            <p className="text-[#A0A0A0]">No coupons available</p>
            <p className="text-sm text-[#707070] mt-1">Check back later for new offers!</p>
          </div>
        ) : (
          coupons.map(coupon => (
            <div
              key={coupon.id}
              className="bg-gradient-to-r from-[#1A1A1A] to-[#252525] rounded-lg overflow-hidden border border-[#333]"
            >
              {/* Coupon Header */}
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-[#B22222]" />
                      <span className="text-xs text-[#B22222] font-semibold uppercase tracking-wide">
                        {coupon.discountType === "percentage" ? "Discount" : "Fixed Off"}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[#F5F5F5] mt-1">{coupon.title}</h3>
                    <p className="text-sm text-[#A0A0A0] mt-1">{coupon.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-[#B22222]">{formatDiscount(coupon)}</div>
                  </div>
                </div>

                {/* Code Section */}
                <div className="mt-4 bg-[#0A0A0A] rounded-lg p-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#707070]">Coupon Code</p>
                    <p className="text-lg font-mono font-semibold text-[#F5F5F5] tracking-wider">
                      {coupon.code}
                    </p>
                  </div>
                  <button
                    onClick={() => copyCode(coupon.code)}
                    className="flex items-center gap-1 px-3 py-2 bg-[#B22222] hover:bg-[#8B1A1A] rounded-lg transition-colors"
                  >
                    {copiedCode === coupon.code ? (
                      <>
                        <Check className="h-4 w-4 text-white" />
                        <span className="text-sm text-white">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-white" />
                        <span className="text-sm text-white">Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Terms */}
                <div className="mt-3 flex items-center gap-4 text-xs text-[#707070]">
                  <span className="flex items-center gap-1">
                    <Tag className="h-3 w-3" />
                    {formatMinOrder(coupon.minOrder)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {getDaysLeft(coupon.endDate)}
                  </span>
                </div>

                {coupon.perUserLimit > 1 && (
                  <p className="mt-2 text-xs text-[#A0A0A0]">
                    Used {coupon.myUsageCount} of {coupon.perUserLimit} times
                  </p>
                )}
              </div>

              {/* Decorative cutouts */}
              <div className="relative h-2">
                <div className="absolute left-0 top-0 w-4 h-4 bg-[#0A0A0A] rounded-full -translate-x-1/2 -translate-y-1/2" />
                <div className="absolute right-0 top-0 w-4 h-4 bg-[#0A0A0A] rounded-full translate-x-1/2 -translate-y-1/2" />
                <div className="absolute inset-x-4 top-0 border-t-2 border-dashed border-[#333]" />
              </div>

              {/* Use Button */}
              <div className="p-4 pt-2">
                <a
                  href="/shop"
                  className="block w-full py-3 bg-[#B22222] hover:bg-[#8B1A1A] text-white text-center font-semibold rounded-lg transition-colors"
                >
                  Use in Shop
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
