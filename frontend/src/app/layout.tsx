import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { BottomNav } from "@/components/bottom-nav";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Volleyball App",
  description: "مدیریت هوشمند تیم‌های والیبال",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className={`${geistSans.variable} font-sans bg-zinc-900 text-zinc-100 antialiased`}>
        {/* فریم اصلی برای شبیه‌سازی موبایل در دسکتاپ و تمام‌صفحه در موبایل */}
        <main className="mx-auto min-h-screen max-w-md bg-zinc-950 pb-24 shadow-2xl border-x border-zinc-800/50">
          <div className="p-4">
            {children}
          </div>
        </main>
        {/* منوی ثابت پایین صفحه */}
        <BottomNav />
      </body>
    </html>
  );
}