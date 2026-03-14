"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { getSession, setSession } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if user is already logged in
  useEffect(() => {
    const session = getSession();
    if (session) {
      console.log("User already logged in, redirecting to /home");
      router.push("/home");
    }
  }, [router]);

  async function handleSubmit() {
    console.log("Login form submitted");
    setLoading(true);
    setError(null);
    
    try {
      console.log("Authenticating user...");
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ emailOrPhone, password })
      });
      
      const json = await res.json();
      
      if (!res.ok) {
        console.log("Authentication failed:", json.error);
        throw new Error(json?.error || "Login failed");
      }
      
      console.log("User authenticated successfully");
      
      // Store user session using auth utility
      setSession(json.member);
      console.log("Session stored using auth utility");
      
      // Redirect to home page
      console.log("Redirecting to /home");
      router.push("/home");
      
    } catch (e) {
      console.error("Login error:", e);
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = emailOrPhone.trim() && password.trim().length >= 6;
  const registered = searchParams.get("registered") === "1";

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A0A0A] px-4">
      <div className="w-full max-w-md bg-[#1A1A1A] rounded-lg p-8 border border-[#252525]">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-[#F5F5F5] mb-2">Member Login</h1>
          <p className="text-sm text-[#A0A0A0]">Sign in to your account</p>
        </div>
        
        <div className="space-y-5">
          {registered ? (
            <div className="rounded-lg border border-[#0A2B1F] bg-[#0A2B1F]/50 p-4 text-sm text-[#34D399]">
              Account created. Please login with your username and password.
            </div>
          ) : null}
          {error ? (
            <div className="rounded-lg border border-[#B22222]/30 bg-[#B22222]/10 p-4 text-sm text-[#B22222]">
              {error}
            </div>
          ) : null}

          <div>
            <Input
              type="text"
              placeholder="Email or phone"
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              disabled={loading}
              className="bg-[#0A0A0A] border-[#252525] text-[#F5F5F5] placeholder:text-[#707070] focus:border-[#B22222]"
            />
          </div>
          <div>
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              onKeyDown={(e) => e.key === "Enter" && canSubmit && handleSubmit()}
              className="bg-[#0A0A0A] border-[#252525] text-[#F5F5F5] placeholder:text-[#707070] focus:border-[#B22222]"
            />
          </div>

          <Button 
            onClick={handleSubmit}
            disabled={!canSubmit || loading}
            className="w-full bg-[#B22222] hover:bg-[#8B1A1A] text-[#F5F5F5] border-0 font-semibold"
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
          
          <div className="text-center pt-4">
            <a href="/register" className="text-sm text-[#B22222] hover:text-[#8B1A1A] transition-colors">
              Don't have an account? Register
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}


