import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { MeshBackground, PremiumSidebar } from "@/components/ui/PremiumShell";
import { AuthProvider } from "@/components/shared/AuthProvider";

export const metadata: Metadata = {
  title: "CareerAlign | AI Resume Optimizer",
  description: "Advanced ATS-compatible resume optimization and semantic matching.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased selection:bg-blue-500/30 selection:text-blue-200`}
      >
        <AuthProvider>
          <MeshBackground />
          <PremiumSidebar />
          <main className="relative">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
