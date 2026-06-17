"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createPlayer } from "@/lib/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError("");

    try {
      // ارسال داده‌ها به بک‌اند
      const player = await createPlayer({
        name: name.trim(),
        nickname: nickname.trim() || undefined,
      });

      // ذخیره اطلاعات بازیکن در LocalStorage برای شبیه‌سازی Session
      localStorage.setItem("playerId", player.id.toString());
      localStorage.setItem("playerName", player.name);

      // هدایت کاربر به صفحه اصلی یا صفحه ساخت تیم
      router.push("/");
    } catch (err: any) {
      setError("خطا در برقراری ارتباط با سرور. مطمئن شوید بک‌اند روشن است.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] flex-col justify-center py-6">
      <Card className="border-zinc-800 bg-zinc-900/50 backdrop-blur-md">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Trophy className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl font-black text-zinc-100">خوش آمدید کاپیتان!</CardTitle>
          <CardDescription className="text-zinc-400">
            برای شروع مدیریت تیم والیبال خود، ابتدا مشخصاتت را وارد کن.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400">نام و نام خانوادگی *</label>
              <Input
                type="text"
                required
                placeholder="مثلا: متین"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-zinc-800 bg-zinc-950 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400">لقب ورزشی (اختیاری)</label>
              <Input
                type="text"
                placeholder="مثلا: اسپک طلایی"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="border-zinc-800 bg-zinc-950 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-indigo-500"
              />
            </div>

            {error && <p className="text-xs font-medium text-red-400 text-center">{error}</p>}

            <Button
              type="submit"
              disabled={loading || !name.trim()}
              className="w-full bg-gradient-to-r from-indigo-500 to-cyan-500 font-bold text-zinc-950 transition-all duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? "در حال ثبت..." : "ورود به اپلیکیشن"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}