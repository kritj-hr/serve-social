"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function RegisterPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    try {
      if (!showOtp) {
        // First step: validate and send OTP
        const res = await fetch("/api/auth/send-otp", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ phone })
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Failed to send OTP");
        setShowOtp(true);
      } else {
        // Second step: verify OTP and register
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ firstName, lastName, phone, email, password, otp })
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Registration failed");
        router.push("/login?registered=1");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  const canContinue =
    firstName.trim() &&
    lastName.trim() &&
    phone.trim() &&
    email.trim() &&
    password.trim().length >= 6 &&
    (showOtp ? otp.trim() : true);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A0A0A] px-4 py-8">
      <div className="w-full max-w-md bg-[#1A1A1A] rounded-lg p-8 border border-[#252525]">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-[#F5F5F5] mb-2">Join Serve & Social</h1>
          <p className="text-sm text-[#A0A0A0]">Create your member account</p>
        </div>
        
        <div className="space-y-5">
          {error ? (
            <div className="rounded-lg border border-[#B22222]/30 bg-[#B22222]/10 p-4 text-sm text-[#B22222]">
              {error}
            </div>
          ) : null}

          {showOtp && (
            <div className="rounded-lg border border-[#0A2B1F] bg-[#0A2B1F]/50 p-4 text-sm text-[#34D399]">
              OTP sent to your phone. Use mock code: 123456
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <div className="mb-2 text-sm font-medium text-[#A0A0A0]">First name</div>
              <Input 
                value={firstName} 
                onChange={(e) => setFirstName(e.target.value)} 
                disabled={showOtp}
                className="bg-[#0A0A0A] border-[#252525] text-[#F5F5F5] placeholder:text-[#707070] focus:border-[#B22222]"
              />
            </label>
            <label className="block">
              <div className="mb-2 text-sm font-medium text-[#A0A0A0]">Last name</div>
              <Input 
                value={lastName} 
                onChange={(e) => setLastName(e.target.value)} 
                disabled={showOtp}
                className="bg-[#0A0A0A] border-[#252525] text-[#F5F5F5] placeholder:text-[#707070] focus:border-[#B22222]"
              />
            </label>
          </div>
          
          <label className="block">
            <div className="mb-2 text-sm font-medium text-[#A0A0A0]">Phone number</div>
            <Input 
              value={phone} 
              onChange={(e) => setPhone(e.target.value)} 
              disabled={showOtp}
              className="bg-[#0A0A0A] border-[#252525] text-[#F5F5F5] placeholder:text-[#707070] focus:border-[#B22222]"
            />
          </label>
          
          <label className="block">
            <div className="mb-2 text-sm font-medium text-[#A0A0A0]">Email</div>
            <Input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              disabled={showOtp}
              className="bg-[#0A0A0A] border-[#252525] text-[#F5F5F5] placeholder:text-[#707070] focus:border-[#B22222]"
            />
          </label>
          
          <label className="block">
            <div className="mb-2 text-sm font-medium text-[#A0A0A0]">Password</div>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={showOtp}
              className="bg-[#0A0A0A] border-[#252525] text-[#F5F5F5] placeholder:text-[#707070] focus:border-[#B22222]"
            />
          </label>

          {showOtp && (
            <label className="block">
              <div className="mb-2 text-sm font-medium text-[#A0A0A0]">Verification Code (OTP)</div>
              <Input
                type="text"
                placeholder="Enter 6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                className="bg-[#0A0A0A] border-[#252525] text-[#F5F5F5] placeholder:text-[#707070] focus:border-[#B22222]"
              />
            </label>
          )}

          <Button
            className="w-full bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0 font-semibold"
            onClick={handleSubmit}
            disabled={!canContinue || loading}
          >
            {loading ? (showOtp ? "Verifying..." : "Sending OTP...") : (showOtp ? "Verify & Register" : "Send OTP")}
          </Button>
          
          <div className="text-center pt-4">
            <a href="/login" className="text-sm text-[#B22222] hover:text-[#8B1A1A] transition-colors">
              Already have an account? Login
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}


