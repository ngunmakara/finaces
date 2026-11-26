"use client";

import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { CategoryBreakdown } from "@/types";
import { CATEGORY_COLORS, formatCurrency } from "@/lib/utils";
import { t, getCategoryLabel } from "@/lib/i18n";

interface CategoryChartProps {
  data: CategoryBreakdown[];
  currency?: string;
}

const FALLBACK_COLORS = [
  "#6366f1",
  "#f59e0b",
  "#ec4899",
  "#3b82f6",
  "#10b981",
  "#8b5cf6",
  "#06b6d4",
  "#f43f5e",
  "#14b8a6",
  "#64748b",
];

export function CategoryChart({ data, currency = "USD" }: CategoryChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>{t.charts.spendingByCategory}</CardTitle>
          <CardDescription>{t.charts.breakdown}</CardDescription>
        </CardHeader>
        <CardContent className="h-72 flex items-center justify-center text-muted-foreground text-sm">
          {t.charts.noExpenses}
        </CardContent>
      </Card>
    );
  }

  const chartData = data.slice(0, 5); // top 5 categories
  const otherAmount = data.slice(5).reduce((acc, curr) => acc + curr.amount, 0);
  if (otherAmount > 0) {
    const total = data.reduce((acc, curr) => acc + curr.amount, 0);
    chartData.push({
      category: "Other Categories",
      amount: Math.round(otherAmount * 100) / 100,
      percentage: Math.round((otherAmount / total) * 1000) / 10,
    });
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle>{t.charts.distribution}</CardTitle>
        <CardDescription>{t.charts.topCategories}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between pt-2">
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload as CategoryBreakdown;
                    return (
                      <div className="rounded-lg border border-border bg-card p-2.5 shadow-xl text-xs space-y-0.5">
                        <p className="font-semibold text-foreground">{getCategoryLabel(item.category)}</p>
                        <p className="text-muted-foreground">
                          {formatCurrency(item.amount, currency)} ({item.percentage}%)
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Pie
                data={chartData}
                innerRadius={55}
                outerRadius={75}
                paddingAngle={4}
                dataKey="amount"
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={CATEGORY_COLORS[entry.category] || FALLBACK_COLORS[index % FALLBACK_COLORS.length]}
                    stroke="transparent"
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend list */}
        <div className="space-y-2 mt-2 pt-2 border-t border-border">
          {chartData.map((entry, index) => {
            const color =
              CATEGORY_COLORS[entry.category] ||
              FALLBACK_COLORS[index % FALLBACK_COLORS.length];
            return (
              <div
                key={entry.category}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2 truncate">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-muted-foreground truncate">{getCategoryLabel(entry.category)}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-medium text-foreground">
                    {formatCurrency(entry.amount, currency)}
                  </span>
                  <span className="text-[10px] text-muted-foreground w-9 text-right">
                    {entry.percentage}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
