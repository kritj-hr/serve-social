import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Serve & Social",
  description: "Tennis court & coach booking"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

