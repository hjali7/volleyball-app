"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createEvent, updateRSVP } from "@/lib/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, MapPin, Clock, Check, X, HelpCircle } from "lucide-react";

export default function EventsPage() {
  const router = useRouter();
  const [playerId, setPlayerId] = useState<number | null>(null);
  const [teamId, setTeamId] = useState<number | null>(null);

  // Stateهای فرم ساخت بازی
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  // ذخیره بازی ساخته شده در حافظه موقت (برای فاز MVP)
  const [activeEvent, setActiveEvent] = useState<any>(null);
  const [userRsvp, setUserRsvp] = useState<string>("pending");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedPlayerId = localStorage.getItem("playerId");
    const storedTeamId = localStorage.getItem("teamId");

    if (!storedPlayerId) {
      router.push("/register");
      return;
    }

    setPlayerId(parseInt(storedPlayerId));
    if (storedTeamId) {
      setTeamId(parseInt(storedTeamId));
    }
  }, [router]);

  // هندل کردن ساخت رویداد جدید
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date || !time || !teamId) return;

    setLoading(true);
    try {
      // ترکیب تاریخ و ساعت برای فرستادن به بک‌اند به صورت ISO
      const eventDateTime = new Date(`${date}T${time}`).toISOString();

      const event = await createEvent({
        team_id: teamId,
        title: title.trim(),
        location: location.trim() || undefined,
        event_date: eventDateTime,
      });

      setActiveEvent(event);
      setUserRsvp("pending"); // وضعیت پیش‌فرض برای بازی جدید
      // خالی کردن فرم
      setTitle("");
      setLocation("");
      setDate("");
      setTime("");
    } catch (err) {
      console.error("خطا در ایجاد رویداد", err);
    } finally {
      setLoading(false);
    }
  };

  // هندل کردن دکمه‌های اعلام حضور (RSVP)
  const handleRsvpChange = async (status: 'going' | 'not_going') => {
    if (!activeEvent || !playerId) return;

    try {
      await updateRSVP(activeEvent.id, {
        player_id: playerId,
        status: status,
      });
      setUserRsvp(status);
    } catch (err) {
      console.error("خطا در به‌روزرسانی وضعیت حضور", err);
    }
  };

  return (
    <div className="space-y-6 pt-4">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <Calendar className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-black text-zinc-100">برنامه‌ریزی بازی‌ها</h1>
        <p className="text-xs text-zinc-400">بازی یا تمرین جدید تنظیم کن و وضعیت حضور تیم را ببین.</p>
      </div>

      {/* اگر تیمی ساخته نشده باشد هشدار نمایش داده می‌شود */}
      {!teamId && (
        <Card className="border-amber-500/20 bg-amber-500/5 text-amber-400 p-4 text-center text-xs font-medium">
          کاپیتان عزیز، ابتدا باید از تب "تیم من" یک تیم بسازی یا عضو یک تیم شوی تا بتوانی بازی تنظیم کنی.
        </Card>
      )}

      {teamId && (
        <Card className="border-zinc-800 bg-zinc-900/40">
          <CardHeader>
            <CardTitle className="text-base font-bold text-zinc-200">تنظیم مسابقه / تمرین جدید</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <Input
                type="text"
                required
                placeholder="عنوان (مثلا: تمرین درون تیمی سه‌شنبه)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="border-zinc-800 bg-zinc-950 text-zinc-100"
              />
              <Input
                type="text"
                placeholder="مکان (مثلا: سالن ورزشی آزادی)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="border-zinc-800 bg-zinc-950 text-zinc-100"
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="border-zinc-800 bg-zinc-950 text-zinc-100 text-right"
                />
                <Input
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="border-zinc-800 bg-zinc-950 text-zinc-100"
                />
              </div>
              <Button type="submit" disabled={loading || !title.trim()} className="w-full bg-indigo-500 font-bold text-zinc-950 hover:bg-indigo-600">
                {loading ? "در حال ثبت..." : "ثبت رویداد و اطلاع‌رسانی"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* نمایش بازی فعال و دکمه‌های RSVP */}
      {activeEvent && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-zinc-400 px-1">رویدادهای برنامه ریزی شده</h3>
          <Card className="border-zinc-800 bg-zinc-900">
            <CardContent className="pt-5 space-y-4">
              <div className="space-y-2">
                <h4 className="font-bold text-base text-zinc-100">{activeEvent.title}</h4>
                {activeEvent.location && (
                  <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <MapPin className="h-3.5 w-3.5 text-indigo-400" />
                    <span>{activeEvent.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" />
                  <span>{new Date(activeEvent.event_date).toLocaleDateString('fa-IR')}</span>
                </div>
              </div>

              {/* دکمه‌های مدیریت حضور و غیاب برای موبایل */}
              <div className="pt-2 border-t border-zinc-800">
                <p className="text-xs font-semibold text-zinc-400 mb-2">وضعیت حضور شما:</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={() => handleRsvpChange('going')}
                    variant={userRsvp === 'going' ? 'default' : 'outline'}
                    className={userRsvp === 'going' ? 'bg-emerald-600 hover:bg-emerald-700 text-white font-bold' : 'border-zinc-800 text-zinc-400'}
                  >
                    <Check className="ml-1 h-4 w-4" /> میام
                  </Button>
                  <Button
                    onClick={() => handleRsvpChange('not_going')}
                    variant={userRsvp === 'not_going' ? 'default' : 'outline'}
                    className={userRsvp === 'not_going' ? 'bg-red-600 hover:bg-red-700 text-white font-bold' : 'border-zinc-800 text-zinc-400'}
                  >
                    <X className="ml-1 h-4 w-4" /> نمیام
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}