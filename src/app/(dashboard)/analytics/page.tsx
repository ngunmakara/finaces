"use client";

import React, { useState, useEffect } from "react";
import { useDashboard } from "../layout";
import { TrendChart } from "@/components/dashboard/trend-chart";
import { CategoryChart } from "@/components/dashboard/category-chart";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, CATEGORY_COLORS } from "@/lib/utils";
import { AnalyticsSummary, CategoryBreakdown, MonthlyTrend } from "@/types";
import { t, getCategoryLabel } from "@/lib/i18n";

export default function AnalyticsPage() {
  const { user } = useDashboard();
  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [trends, setTrends] = useState<MonthlyTrend[]>([]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/analytics");
        if (res.ok) {
          const data = await res.json();
          setSummary(data.summary);
          setCategories(data.categoryExpenses);
          setTrends(data.monthlyTrends);
        }
      } catch (err) {
        console.error("Analytics fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const currency = user?.currency || "USD";

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          {t.analytics.title}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t.analytics.subtitle}
        </p>
      </div>

      {/* KPI Highlight Strip */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-5">
              <span className="text-xs font-medium text-muted-foreground uppercase">
                {t.analytics.totalInflow}
              </span>
              <p className="text-2xl font-bold text-emerald-400 mt-2">
                {formatCurrency(summary?.totalIncome || 0, currency)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {t.analytics.totalInflowSub}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <span className="text-xs font-medium text-muted-foreground uppercase">
                {t.analytics.totalOutflow}
              </span>
              <p className="text-2xl font-bold text-foreground mt-2">
                {formatCurrency(summary?.totalExpenses || 0, currency)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {t.analytics.totalOutflowSub}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <span className="text-xs font-medium text-muted-foreground uppercase">
                {t.analytics.savingsConversion}
              </span>
              <p className="text-2xl font-bold text-indigo-400 mt-2">
                {summary?.savingsRate ?? 0}%
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {t.analytics.savingsConversionSub}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Charts */}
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

      {/* Category Deep Dive Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t.analytics.categoryBreakdown}</CardTitle>
          <CardDescription>
            {t.analytics.categoryBreakdownDesc}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-full rounded-md" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              {t.analytics.noCategories}
            </p>
          ) : (
            <div className="divide-y divide-border">
              {categories.map((item) => {
                const color = CATEGORY_COLORS[item.category] || "#6366f1";
                return (
                  <div
                    key={item.category}
                    className="flex flex-col sm:flex-row sm:items-center justify-between py-3.5 gap-2"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-3 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-sm font-medium text-foreground">
                        {getCategoryLabel(item.category)}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Bar indicator */}
                      <div className="w-32 sm:w-48 h-2 rounded-full bg-secondary overflow-hidden hidden sm:block">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${item.percentage}%`,
                            backgroundColor: color,
                          }}
                        />
                      </div>

                      <div className="text-right min-w-[100px]">
                        <span className="text-sm font-semibold text-foreground">
                          {formatCurrency(item.amount, currency)}
                        </span>
                        <span className="text-xs text-muted-foreground ml-2">
                          ({item.percentage}%)
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
