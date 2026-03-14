// Authentication utilities

export interface UserSession {
  member: any;
  timestamp: number;
}

export function getSession(): UserSession | null {
  try {
    if (typeof window === 'undefined') return null;
    
    const session = localStorage.getItem("userSession");
    if (!session) return null;
    
    const parsedSession = JSON.parse(session) as UserSession;
    
    // Check if session is valid (optional: add expiry check)
    if (!parsedSession.member) {
      localStorage.removeItem("userSession");
      return null;
    }
    
    return parsedSession;
  } catch (error) {
    console.error("Error getting session:", error);
    localStorage.removeItem("userSession");
    return null;
  }
}

export function setSession(member: any): void {
  try {
    if (typeof window === 'undefined') return;
    
    const session: UserSession = {
      member,
      timestamp: Date.now()
    };
    
    localStorage.setItem("userSession", JSON.stringify(session));
    console.log("Session stored in localStorage");
  } catch (error) {
    console.error("Error setting session:", error);
  }
}

export function clearSession(): void {
  try {
    if (typeof window === 'undefined') return;
    
    localStorage.removeItem("userSession");
    console.log("Session cleared from localStorage");
  } catch (error) {
    console.error("Error clearing session:", error);
  }
}

export function isAuthenticated(): boolean {
  return getSession() !== null;
}
