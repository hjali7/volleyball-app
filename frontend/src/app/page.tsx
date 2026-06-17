"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [playerName, setPlayerName] = useState("");

  useEffect(() => {
    const storedId = localStorage.getItem("playerId");
    const storedName = localStorage.getItem("playerName");

    // اگر کاربر ثبت نام نکرده باشد، به صفحه ثبت نام هدایت می‌شود
    if (!storedId) {
      router.push("/register");
    } else if (storedName) {
      setPlayerName(storedName);
    }
  }, [router]);

  return (
    <div className="space-y-6 pt-4">
      <div className="space-y-2">
        <h1 className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
          سلام، {playerName || "کاپیتان"} 👋
        </h1>
        <p className="text-sm text-zinc-400">به داشبورد مدیریت تیم خوش آمدی.</p>
      </div>

      {/* بخش وضعیت تیم در آینده اینجا قرار می‌گیرد */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 space-y-4">
        <div className="space-y-1">
          <h3 className="font-bold text-base text-zinc-200">هنوز تیمی نساخته‌ای!</h3>
          <p className="text-xs text-zinc-400">
            برای شروع بازی‌ها و ترکیب‌چینی، باید ابتدا یک تیم ایجاد کنی یا با کد دعوت به یک تیم ملحق شوی.
          </p>
        </div>
      </div>
    </div>
  );
}