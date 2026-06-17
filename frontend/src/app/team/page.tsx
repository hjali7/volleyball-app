"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createTeam, joinTeam } from "@/lib/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, PlusCircle, LogIn, Copy, Check } from "lucide-react";

export default function TeamPage() {
  const router = useRouter();
  const [playerId, setPlayerId] = useState<number | null>(null);
  
  // Stateهای مربوط به ساخت تیم
  const [teamName, setTeamName] = useState("");
  const [createdTeam, setCreatedTeam] = useState<any>(null);
  
  // Stateهای مربوط به ورود به تیم
  const [inviteCode, setInviteCode] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", isError: false });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const storedId = localStorage.getItem("playerId");
    if (!storedId) {
      router.push("/register");
    } else {
      setPlayerId(parseInt(storedId));
    }
  }, [router]);

  // ۱. هندل کردن ساخت تیم جدید
  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim() || !playerId) return;

    setLoading(true);
    setMessage({ text: "", isError: false });

    try {
      const team = await createTeam(teamName.trim(), playerId);
      setCreatedTeam(team);
      localStorage.setItem("teamId", team.id.toString());
      setMessage({ text: `تیم ${team.name} با موفقیت ساخته شد!`, isError: false });
    } catch (err: any) {
      setMessage({ text: "خطا در ساخت تیم. مجدداً تلاش کنید.", isError: true });
    } finally {
      setLoading(false);
    }
  };

  // ۲. هندل کردن پیوستن به تیم با کد دعوت
  const handleJoinTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim() || !playerId) return;

    setLoading(true);
    setMessage({ text: "", isError: false });

    try {
      const res = await joinTeam(playerId, inviteCode.trim());
      setMessage({ text: res.message || "با موفقیت به تیم ملحق شدید!", isError: false });
      setInviteCode("");
      // در آینده می‌توان کاربر را به صفحه لیست بازیکنان تیم هدایت کرد
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || "کد دعوت نامعتبر است یا مشکلی پیش آمده.";
      setMessage({ text: errMsg, isError: true });
    } finally {
      setLoading(false);
    }
  };

  // کپی کردن کد دعوت در کلیپ‌بورد
  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 pt-4">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <Users className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-black text-zinc-100">مدیریت تیم والیبال</h1>
        <p className="text-xs text-zinc-400">یک تیم جدید بساز یا به تیم دوستانت ملحق شو.</p>
      </div>

      <Tabs defaultValue="create" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-zinc-900 border border-zinc-800 p-1 rounded-xl">
          <TabsTrigger value="create" className="rounded-lg font-bold text-xs data-[state=active]:bg-indigo-500 data-[state=active]:text-zinc-950">
            <PlusCircle className="ml-1.5 h-4 w-4" /> ساخت تیم جدید
          </TabsTrigger>
          <TabsTrigger value="join" className="rounded-lg font-bold text-xs data-[state=active]:bg-indigo-500 data-[state=active]:text-zinc-950">
            <LogIn className="ml-1.5 h-4 w-4" /> ورود با کد دعوت
          </TabsTrigger>
        </TabsList>

        {/* محتوای تب ساخت تیم */}
        <TabsContent value="create" className="mt-4">
          <Card className="border-zinc-800 bg-zinc-900/40">
            <CardHeader>
              <CardTitle className="text-base font-bold text-zinc-200">کاپیتان تیم خودت باش</CardTitle>
              <CardDescription className="text-xs text-zinc-400">با ساخت تیم، یک کد دعوت اختصاصی برای بازیکنانت دریافت می‌کنی.</CardDescription>
            </CardHeader>
            <CardContent>
              {!createdTeam ? (
                <form onSubmit={handleCreateTeam} className="space-y-4">
                  <div className="space-y-1.5">
                    <Input
                      type="text"
                      required
                      placeholder="نام تیم (مثلا: عقاب‌های سرخ)"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="border-zinc-800 bg-zinc-950 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-indigo-500"
                    />
                  </div>
                  <Button type="submit" disabled={loading || !teamName.trim()} className="w-full bg-indigo-500 font-bold text-zinc-950 hover:bg-indigo-600">
                    {loading ? "در حال ساخت..." : "ایجاد تیم"}
                  </Button>
                </form>
              ) : (
                <div className="rounded-xl bg-zinc-950 p-4 border border-zinc-800 space-y-3 text-center">
                  <p className="text-xs text-zinc-400 font-medium">کد دعوت را برای بازیکنان تیمت بفرست:</p>
                  <div className="flex items-center justify-between gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2">
                    <span className="font-mono text-lg font-bold text-cyan-400 tracking-wider">{createdTeam.invite_code}</span>
                    <Button type="button" size="icon" variant="ghost" onClick={() => copyToClipboard(createdTeam.invite_code)} className="h-8 w-8 text-zinc-400 hover:text-zinc-200">
                      {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <Button onClick={() => setCreatedTeam(null)} variant="outline" className="w-full border-zinc-800 text-zinc-400 text-xs">
                    ساخت یک تیم دیگر
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* محتوای تب ورود به تیم */}
        <TabsContent value="join" className="mt-4">
          <Card className="border-zinc-800 bg-zinc-900/40">
            <CardHeader>
              <CardTitle className="text-base font-bold text-zinc-200">پیوستن به تیم دوستان</CardTitle>
              <CardDescription className="text-xs text-zinc-400">کد دعوت ۸ رقمی که کاپیتان تیم برایت فرستاده را وارد کن.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleJoinTeam} className="space-y-4">
                <div className="space-y-1.5">
                  <Input
                    type="text"
                    required
                    maxLength={8}
                    placeholder="مثلا: a1b2c3d4"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    className="border-zinc-800 bg-zinc-950 text-zinc-100 placeholder:text-zinc-600 font-mono text-center tracking-widest focus-visible:ring-indigo-500"
                  />
                </div>
                <Button type="submit" disabled={loading || inviteCode.length !== 8} className="w-full bg-cyan-500 font-bold text-zinc-950 hover:bg-cyan-600">
                  {loading ? "در حال بررسی..." : "ملحق شدن به تیم"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {message.text && (
        <p className={`text-xs font-bold text-center ${message.isError ? "text-red-400" : "text-green-400"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}