"use client";

import React, { useEffect, useState } from "react";
import { useDashboard } from "./layout";
import { MetricCard } from "@/components/dashboard/metric-card";
import { TrendChart } from "@/components/dashboard/trend-chart";
import { CategoryChart } from "@/components/dashboard/category-chart";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Percent,
  Plus,
  RefreshCw,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { AnalyticsSummary, CategoryBreakdown, MonthlyTrend, Transaction } from "@/types";
import { t } from "@/lib/i18n";

export default function DashboardOverviewPage() {
  const { user, openNewTransactionModal, refreshCounter } = useDashboard();

  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [trends, setTrends] = useState<MonthlyTrend[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [analyticsRes, txRes] = await Promise.all([
        fetch("/api/analytics"),
        fetch("/api/transactions?sortBy=date&order=desc"),
      ]);

      if (analyticsRes.ok) {
        const data = await analyticsRes.json();
        setSummary(data.summary);
        setCategories(data.categoryExpenses);
        setTrends(data.monthlyTrends);
      }

      if (txRes.ok) {
        const txData = await txRes.json();
        setRecentTransactions(txData.transactions.slice(0, 6));
      }
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [refreshCounter]);

  const currency = user?.currency || "USD";

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {t.dashboard.title}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t.dashboard.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={loadDashboardData}
            className="gap-2 text-xs"
            disabled={isLoading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            {t.actions.refresh}
          </Button>
          <Button
            variant="gradient"
            size="sm"
            onClick={openNewTransactionModal}
            className="gap-2 text-xs font-semibold shadow-sm"
          >
            <Plus className="h-4 w-4" />
            {t.actions.addTransaction}
          </Button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title={t.dashboard.netBalance}
            value={formatCurrency(summary?.netSavings || 0, currency)}
            subtitle={t.dashboard.netBalanceSub}
            icon={Wallet}
            variant={summary && summary.netSavings >= 0 ? "success" : "destructive"}
          />
          <MetricCard
            title={t.dashboard.totalIncome}
            value={formatCurrency(summary?.totalIncome || 0, currency)}
            subtitle={t.dashboard.totalIncomeSub}
            icon={ArrowDownLeft}
            variant="success"
          />
          <MetricCard
            title={t.dashboard.totalExpenses}
            value={formatCurrency(summary?.totalExpenses || 0, currency)}
            subtitle={t.dashboard.totalExpensesSub}
            icon={ArrowUpRight}
            variant="destructive"
          />
          <MetricCard
            title={t.dashboard.savingsRate}
            value={`${summary?.savingsRate ?? 0}%`}
            subtitle={t.dashboard.savingsRateSub}
            icon={Percent}
            variant="indigo"
          />
        </div>
      )}

      {/* Visual Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {isLoading ? (
            <Skeleton className="h-[380px] w-full rounded-xl" />
          ) : (
            <TrendChart data={trends} currency={currency} />
          )}
        </div>

        <div className="lg:col-span-1">
          {isLoading ? (
            <Skeleton className="h-[380px] w-full rounded-xl" />
          ) : (
            <CategoryChart data={categories} currency={currency} />
          )}
        </div>
      </div>

      {/* Recent Activity Table Preview */}
      <div>
        {isLoading ? (
          <Skeleton className="h-64 w-full rounded-xl" />
        ) : (
          <RecentTransactions
            transactions={recentTransactions}
            currency={currency}
          />
        )}
      </div>
    </div>
  );
}
