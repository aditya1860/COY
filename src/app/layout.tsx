import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BottomNav } from "@/components/navigation/BottomNav";

export const metadata: Metadata = {
  title: "Coy — Discover",
  description:
    "Discover profiles and express interest privately. Mutual matches only.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FAF8F5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
        <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col pb-safe-nav">
          {children}
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
