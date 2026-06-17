"use client";

import { useState, useEffect } from "react";
import { calculateDongs, getFinanceStatus, togglePaymentStatus } from "@/lib/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, CheckCircle2, XCircle, DollarSign } from "lucide-react";

export default function FinancePage() {
  const [eventId] = useState<number>(1); // به صورت پیش‌فرض بازی اول
  const [totalCost, setTotalCost] = useState("");
  const [debts, setDebts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchFinanceData = async () => {
    try {
      const data = await getFinanceStatus(eventId);
      setDebts(data);
    } catch (e) {
      console.log("هنوز هزینه‌ای محاسبه نشده است.");
    }
  };

  useEffect(() => {
    fetchFinanceData();
  }, [eventId]);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totalCost) return;
    setLoading(true);
    try {
      await calculateDongs(eventId, parseFloat(totalCost));
      await fetchFinanceData();
      setTotalCost("");
    } catch (err) {
      alert("خطا! مطمئن شوید بازیکنان ابتدا حضور خود را تایید کرده‌اند.");
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePaid = async (playerId: number, currentStatus: boolean) => {
    try {
      await togglePaymentStatus(eventId, playerId, !currentStatus);
      // آپدیت محلی وضعیت در کامپوننت برای سرعت UX
      setDebts(prev => prev.map(d => d.player_id === playerId ? { ...d, is_paid: !currentStatus } : d));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 pt-4">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <Wallet className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-black text-zinc-100">مدیریت مالی و دُنگ‌ها</h1>
        <p className="text-xs text-zinc-400">هزینه سالن را وارد کن تا سیستم سهم هر بازیکن حاضر را حساب کند.</p>
      </div>

      {/* فرم ثبت هزینه کل سالن */}
      <Card className="border-zinc-800 bg-zinc-900/40">
        <CardHeader><CardTitle className="text-sm font-bold text-zinc-200">ثبت مخارج اجاره سالن</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleCalculate} className="flex gap-2">
            <Input
              type="number"
              required
              placeholder="هزینه کل سالن (تومان) مثلاً ۲۰۰۰۰۰"
              value={totalCost}
              onChange={(e) => setTotalCost(e.target.value)}
              className="border-zinc-800 bg-zinc-950 text-zinc-100"
            />
            <Button type="submit" disabled={loading} className="bg-indigo-500 font-bold text-zinc-950 hover:bg-indigo-600 text-xs">
              {loading ? "حساب..." : "تقسیم دُنگ"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* لیست وضعیت بدهی‌ها */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-zinc-400 px-1">لیست تسویه حساب بازیکنان</h3>
        {debts.length === 0 ? (
          <p className="text-xs text-center text-zinc-500 py-4">هیچ دُنگی برای این بازی محاسبه نشده است.</p>
        ) : (
          <div className="space-y-2">
            {debts.map((debt) => (
              <div key={debt.player_id} className="flex items-center justify-between p-3 rounded-xl border border-zinc-800 bg-zinc-900">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-zinc-200">{debt.name} {debt.nickname && `(${debt.nickname})`}</p>
                  <p className="text-xs text-zinc-400 font-mono">{debt.amount_due.toLocaleString()} تومان</p>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleTogglePaid(debt.player_id, debt.is_paid)}
                  variant="ghost"
                  className={`h-8 gap-1 rounded-lg text-xs font-semibold ${
                    debt.is_paid ? "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20" : "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                  }`}
                >
                  {debt.is_paid ? (
                    <> <CheckCircle2 className="h-4 w-4" /> پرداخت شده </>
                  ) : (
                    <> <XCircle className="h-4 w-4" /> بدهکار </>
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}