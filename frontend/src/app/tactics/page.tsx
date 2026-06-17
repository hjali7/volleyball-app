"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { getTeamPlayers, getTacticBoard, updateTacticBoard, Player, PositionUpdate } from "@/lib/services";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShieldAlert, Save, RefreshCw } from "lucide-react";

interface BoardPlayer extends Player {
  x: number; // موقعیت بر حسب درصد (۰ تا ۱۰۰)
  y: number; // موقعیت بر حسب درصد (۰ تا ۱۰۰)
}

export default function TacticsPage() {
  const router = useRouter();
  const boardRef = useRef<HTMLDivElement>(null);
  
  const [teamId, setTeamId] = useState<number | null>(null);
  const [eventId, setEventId] = useState<number>(1); // به صورت پیش‌فرض برای مسابقه اول
  const [players, setPlayers] = useState<BoardPlayer[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draggedPlayerId, setDraggedPlayerId] = useState<number | null>(null);

  useEffect(() => {
    const storedTeamId = localStorage.getItem("teamId");
    if (!storedTeamId) {
      router.push("/team");
      return;
    }
    setTeamId(parseInt(storedTeamId));
    loadBoardData(parseInt(storedTeamId), eventId);
  }, [router, eventId]);

  // بارگذاری لیست بازیکنان و موقعیت‌های ذخیره شده آن‌ها
  const loadBoardData = async (tId: number, eId: number) => {
    setLoading(true);
    try {
      const teamPlayers = await getTeamPlayers(tId);
      let savedPositions: PositionUpdate[] = [];
      
      try {
        savedPositions = await getTacticBoard(eId);
      } catch (e) {
        console.log("هنوز چیدمانی برای این بازی ذخیره نشده است.");
      }

      // ترکیب اطلاعات بازیکن با مختصات او (اگر ذخیره نشده باشد، در موقعیت پیش فرض قرار می‌گیرد)
      const اولیهPlayers = teamPlayers.map((player, index) => {
        const savedPos = savedPositions.find(p => p.player_id === player.id);
        return {
          ...player,
          x: savedPos ? savedPos.x : 15 + (index * 14) % 70, // چیدمان خطی اولیه
          y: savedPos ? savedPos.y : 80, // قرارگیری در انتهای زمین به صورت پیش‌فرض
        };
      });

      setPlayers(اولیهPlayers);
    } catch (err) {
      console.error("خطا در بارگذاری اطلاعات تخته", err);
    } finally {
      setLoading(false);
    }
  };

  // شروع درگ (لمس یا کلیک)
  const handlePointerDown = (playerId: number) => {
    setDraggedPlayerId(playerId);
  };

  // در حال حرکت دادن روی زمین
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggedPlayerId === null || !boardRef.current) return;

    const rect = boardRef.current.getBoundingClientRect();
    
    // محاسبه موقعیت دقیق انگشت/موس بر حسب درصد در دایره زمین
    let x = ((e.clientX - rect.left) / rect.width) * 100;
    let y = ((e.clientY - rect.top) / rect.height) * 100;

    // محدود کردن حرکت بازیکن در فضای داخل زمین (مرزهای ۰ تا ۱۰۰)
    x = Math.max(5, Math.min(95, x));
    y = Math.max(5, Math.min(95, y));

    setPlayers(prev =>
      prev.map(p => (p.id === draggedPlayerId ? { ...p, x, y } : p))
    );
  };

  // پایان حرکت
  const handlePointerUp = () => {
    setDraggedPlayerId(null);
  };

  // ذخیره نهایی چیدمان در بک‌اند
  const handleSaveBoard = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const positionsToSave: PositionUpdate[] = players.map(p => ({
        player_id: p.id,
        x: p.x,
        y: p.y
      }));
      await updateTacticBoard(eventId, positionsToSave);
      alert("ترکیب تیم با موفقیت ذخیره شد!");
    } catch (err) {
      console.error("خطا در ذخیره تخته", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 pt-4 select-none">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-indigo-400" />
          <h1 className="text-lg font-black text-zinc-100">تخته تاکتیک تیم</h1>
        </div>
        <Button 
          onClick={handleSaveBoard} 
          disabled={saving || players.length === 0}
          className="bg-indigo-500 text-zinc-950 font-bold h-9 text-xs gap-1"
        >
          <Save className="h-4 w-4" />
          {saving ? "در حال ذخیره..." : "ذخیره ترکیب"}
        </Button>
      </div>

      {loading ? (
        <div className="flex h-60 items-center justify-center text-zinc-500 text-xs gap-2">
          <RefreshCw className="h-4 w-4 animate-spin" /> در حال بارگذاری بازیکنان...
        </div>
      ) : (
        <Card className="relative overflow-hidden border-zinc-800 bg-zinc-950">
          {/* زمین والیبال شبیه‌سازی شده با CSS */}
          <div
            ref={boardRef}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="relative aspect-[9/14] w-full rounded-xl border-2 border-zinc-700 bg-gradient-to-b from-blue-950/40 to-indigo-950/60 touch-none"
          >
            {/* خط وسط زمین والیبال */}
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-zinc-600/70" />
            {/* تور وسط زمین */}
            <div className="absolute top-1/2 left-0 right-0 h-4 bg-zinc-500/10 border-y border-dashed border-zinc-400/30 -translate-y-1/2" />
            {/* خطوط یک‌سوم (خط حمله) */}
            <div className="absolute top-[33.3%] left-0 right-0 h-px bg-zinc-700/40" />
            <div className="absolute top-[66.6%] left-0 right-0 h-px bg-zinc-700/40" />

            {/* رندر کردن اعضای تیم روی تخته */}
            {players.map((player) => (
              <div
                key={player.id}
                onPointerDown={() => handlePointerDown(player.id)}
                style={{
                  left: `${player.x}%`,
                  top: `${player.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
                className={`absolute flex h-11 w-11 cursor-grab items-center justify-center rounded-full border-2 font-black text-xs transition-shadow active:cursor-grabbing ${
                  draggedPlayerId === player.id
                    ? "border-cyan-400 bg-zinc-900 text-cyan-400 shadow-lg shadow-cyan-500/20 z-30 scale-110"
                    : "border-indigo-500 bg-zinc-900 text-indigo-400 z-20"
                }`}
              >
                {/* نمایش دو حرف اول نام بازیکن */}
                {player.name.substring(0, 2)}
                
                {/* تگ کوچک نمایش نام کامل بالای سر مهره */}
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-zinc-950/80 px-1 py-0.5 text-[9px] text-zinc-400 border border-zinc-800/50">
                  {player.nickname || player.name}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
      <p className="text-[10px] text-center text-zinc-500">
        مهره بازیکنان را لمس کرده و روی زمین جابه‌جا کنید. مختصات به صورت خودکار برای همه نمایشگرها همگام می‌شود.
      </p>
    </div>
  );
}