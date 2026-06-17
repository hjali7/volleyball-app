"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, Calendar, ShieldAlert, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { label: "تیم من", href: "/team", icon: Users },
    { label: "بازی‌ها", href: "/events", icon: Calendar },
    { label: "تخته تاکتیک", href: "/tactics", icon: ShieldAlert },
    { label: "مالی", href: "/finance", icon: Wallet },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-md border-t border-zinc-800 bg-zinc-950/80 p-2 backdrop-blur-lg">
      <div className="flex justify-around items-center">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 p-2 text-xs font-medium transition-all duration-200 active:scale-95",
                isActive ? "text-indigo-500 scale-105" : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "stroke-[2.5]")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}