"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      console.log("AuthGuard: Checking authentication...");
      
      try {
        const session = localStorage.getItem("userSession");
        
        if (!session) {
          console.log("AuthGuard: No session found, redirecting to /login");
          router.push("/login");
          return;
        }

        const parsedSession = JSON.parse(session);
        
        if (!parsedSession.member) {
          console.log("AuthGuard: Invalid session, redirecting to /login");
          localStorage.removeItem("userSession");
          router.push("/login");
          return;
        }

        console.log("AuthGuard: Valid session found");
        setIsAuthenticated(true);
      } catch (error) {
        console.error("AuthGuard: Error checking auth:", error);
        localStorage.removeItem("userSession");
        router.push("/login");
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center">
        <div className="text-slate-600">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center">
        <div className="text-slate-600">Redirecting to login...</div>
      </div>
    );
  }

  return <>{children}</>;
}
