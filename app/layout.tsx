import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "晨曦 - AI Life Companion Coach",
  description: "Observe → Understand → Remember → Reflect → Coach → Grow Together",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="zh-CN">
        <body className="min-h-screen bg-slate-50">{children}</body>
      </html>
    </ClerkProvider>
  );
}
