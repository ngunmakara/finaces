"use client";

import React, { useState, useEffect } from "react";
import { useDashboard } from "../layout";
import { useTheme } from "@/components/layout/theme-provider";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { CURRENCY_SYMBOLS } from "@/lib/utils";
import { t, formatTemplate } from "@/lib/i18n";
import {
  User,
  Download,
  FileSpreadsheet,
  FileCode,
  Palette,
  Sun,
  Moon,
  Save,
} from "lucide-react";

export default function SettingsPage() {
  const { user, refreshUser } = useDashboard();
  const { theme, setTheme } = useTheme();
  const { success, error } = useToast();

  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setCurrency(user.currency || "USD");
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, currency }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update settings");
      }

      success(t.messages.profileUpdated);
      await refreshUser();
    } catch (err: any) {
      error(err.message || t.messages.saveFailed);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = (format: "csv" | "json") => {
    const link = document.createElement("a");
    link.href = `/api/export?format=${format}`;
    link.setAttribute("download", `financeflow-export.${format}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    success(formatTemplate(t.messages.exporting, { format: format.toUpperCase() }));
  };

  return (
    <div className="space-y-8 max-w-4xl animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          {t.settings.title}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t.settings.subtitle}
        </p>
      </div>

      {/* Profile Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-400" />
            {t.settings.profile}
          </CardTitle>
          <CardDescription>
            {t.settings.profileDesc}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  {t.settings.fullName}
                </label>
                <Input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">
                  {t.settings.email}
                </label>
                <Input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="bg-secondary/40 text-muted-foreground cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">
                {t.settings.displayCurrency}
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="flex h-9 w-full sm:w-64 rounded-lg border border-border bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 text-foreground"
              >
                {Object.entries(CURRENCY_SYMBOLS).map(([code, sym]) => (
                  <option key={code} value={code}>
                    {code} ({sym})
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground mt-1.5">
                {t.settings.currencyHint}
              </p>
            </div>

            <div className="pt-2">
              <Button type="submit" variant="gradient" isLoading={isSaving} className="gap-2">
                <Save className="h-4 w-4" />
                {t.actions.saveChanges}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Appearance Theme Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-purple-400" />
            {t.settings.appearance}
          </CardTitle>
          <CardDescription>
            {t.settings.appearanceDesc}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`flex items-center gap-3 rounded-xl border p-4 transition-all ${
                theme === "dark"
                  ? "border-indigo-500 bg-indigo-500/10 text-foreground shadow-sm"
                  : "border-border bg-secondary/30 text-muted-foreground hover:bg-secondary"
              }`}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-700 text-indigo-400">
                <Moon className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold">{t.settings.darkMode}</p>
                <p className="text-xs text-muted-foreground">{t.settings.darkModeDesc}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`flex items-center gap-3 rounded-xl border p-4 transition-all ${
                theme === "light"
                  ? "border-indigo-500 bg-indigo-500/10 text-foreground shadow-sm"
                  : "border-border bg-secondary/30 text-muted-foreground hover:bg-secondary"
              }`}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-100 border border-zinc-300 text-amber-500">
                <Sun className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold">{t.settings.lightMode}</p>
                <p className="text-xs text-muted-foreground">{t.settings.lightModeDesc}</p>
              </div>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Data Export Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-emerald-400" />
            {t.settings.export}
          </CardTitle>
          <CardDescription>
            {t.settings.exportDesc}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-secondary/20 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
                  <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
                  {t.settings.csvTitle}
                </div>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  {t.settings.csvDesc}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 gap-2 w-full justify-center"
                onClick={() => handleExport("csv")}
              >
                <Download className="h-3.5 w-3.5" />
                {t.actions.downloadCsv}
              </Button>
            </div>

            <div className="rounded-xl border border-border bg-secondary/20 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
                  <FileCode className="h-5 w-5 text-indigo-400" />
                  {t.settings.jsonTitle}
                </div>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  {t.settings.jsonDesc}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 gap-2 w-full justify-center"
                onClick={() => handleExport("json")}
              >
                <Download className="h-3.5 w-3.5" />
                {t.actions.downloadJson}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
