
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "RoadGuard AI | Intelligent Road Safety",
  description:
    "AI-powered pedestrian and vehicle interaction monitoring with real-time risk assessment and roadside alerts.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F7F9FC] text-slate-800 antialiased">
        {children}
      </body>
    </html>
  );
}
