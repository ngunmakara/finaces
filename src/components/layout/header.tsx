"use client";

import React, { useState } from "react";
import { Menu, Sun, Moon, Plus } from "lucide-react";
import { useTheme } from "./theme-provider";
import { Button } from "@/components/ui/button";
import { Sidebar } from "./sidebar";
import { t } from "@/lib/i18n";

interface HeaderProps {
  user?: {
    name: string;
    email: string;
  } | null;
  onNewTransaction?: () => void;
}

export function Header({ user, onNewTransaction }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-card/75 backdrop-blur-md px-4 sm:px-8">
        <div className="flex items-center gap-3">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">បើកម៉ឺនុយ</span>
          </button>

          <span className="text-sm font-medium text-muted-foreground hidden sm:inline-block">
            {t.auth.welcomeBack}, <strong className="text-foreground">{user?.name || "អ្នកប្រើប្រាស់"}</strong>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            title={theme === "dark" ? t.settings.lightMode : t.settings.darkMode}
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-500" />
            )}
            <span className="sr-only">ប្តូរស្បែក</span>
          </button>

          {/* Quick Action Button */}
          {onNewTransaction && (
            <Button
              onClick={onNewTransaction}
              variant="gradient"
              size="sm"
              className="gap-2 shadow-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">{t.actions.addTransaction}</span>
              <span className="sm:hidden">{t.actions.add}</span>
            </Button>
          )}
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-50 h-full w-72 bg-card shadow-2xl">
            <Sidebar
              user={user}
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
