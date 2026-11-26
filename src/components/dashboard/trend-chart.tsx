"use client";

import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { MonthlyTrend } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { t } from "@/lib/i18n";

interface TrendChartProps {
  data: MonthlyTrend[];
  currency?: string;
}

export function TrendChart({ data, currency = "USD" }: TrendChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>{t.charts.cashFlow}</CardTitle>
          <CardDescription>{t.charts.cashFlowDesc}</CardDescription>
        </CardHeader>
        <CardContent className="h-72 flex items-center justify-center text-muted-foreground text-sm">
          {t.charts.noHistory}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <CardTitle>{t.charts.performance}</CardTitle>
            <CardDescription>{t.charts.performanceDesc}</CardDescription>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              {t.charts.income}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
              {t.charts.expenses}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="rgba(255, 255, 255, 0.08)"
              />
              <XAxis
                dataKey="month"
                stroke="#71717a"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#71717a"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value >= 1000 ? `${value / 1000}k` : value}`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const inc = payload[0]?.value as number;
                    const exp = payload[1]?.value as number;
                    return (
                      <div className="rounded-lg border border-border bg-card p-3 shadow-xl text-xs space-y-1">
                        <p className="font-semibold text-foreground">
                          {payload[0]?.payload.month}
                        </p>
                        <p className="text-emerald-400">
                          {t.charts.income}: {formatCurrency(inc, currency)}
                        </p>
                        <p className="text-indigo-400">
                          {t.charts.expenses}: {formatCurrency(exp, currency)}
                        </p>
                        <p className="text-muted-foreground pt-1 border-t border-border">
                          {t.charts.net}: {formatCurrency(inc - exp, currency)}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="income"
                stroke="#10b981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorIncome)"
              />
              <Area
                type="monotone"
                dataKey="expenses"
                stroke="#6366f1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorExpense)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
