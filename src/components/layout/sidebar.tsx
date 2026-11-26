"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  Target,
  Settings,
  LogOut,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { t } from "@/lib/i18n";

interface SidebarProps {
  user?: {
    name: string;
    email: string;
  } | null;
  onNavigate?: () => void;
}

const navItems = [
  { name: t.nav.overview, href: "/", icon: LayoutDashboard },
  { name: t.nav.transactions, href: "/transactions", icon: ArrowLeftRight },
  { name: t.nav.analytics, href: "/analytics", icon: PieChart },
  { name: t.nav.budgets, href: "/budgets", icon: Target },
  { name: t.nav.settings, href: "/settings", icon: Settings },
];

export function Sidebar({ user, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { success, error } = useToast();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      success(t.messages.loggedOut);
      router.push("/login");
      router.refresh();
    } catch (err) {
      error(t.messages.logoutFailed);
    }
  };

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-card/60 backdrop-blur-md px-4 py-6">
      {/* Brand Logo */}
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 via-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/20 text-white">
          <TrendingUp className="h-5 w-5" />
        </div>
        <div>
          <span className="text-base font-bold tracking-tight text-foreground flex items-center gap-1.5">
            {t.appName}
            <span className="text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded-full">
              {t.pro}
            </span>
          </span>
          <p className="text-xs text-muted-foreground leading-snug">{t.appTagline}</p>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 space-y-1.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-indigo-600/10 text-indigo-400 font-semibold border border-indigo-500/20 shadow-sm"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 transition-transform group-hover:scale-110",
                  isActive ? "text-indigo-400" : "text-muted-foreground group-hover:text-foreground"
                )}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Bottom User Profile & Logout */}
      <div className="border-t border-border pt-4 mt-auto space-y-3">
        {user && (
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 text-xs font-bold uppercase">
              {user.name.slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">{user.name}</p>
              <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-red-500/10 hover:text-red-400 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          {t.actions.signOut}
        </button>
      </div>
    </aside>
  );
}
