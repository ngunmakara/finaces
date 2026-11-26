"use client";

import React, { useState, useEffect } from "react";
import { useDashboard } from "../layout";
import { BudgetCard } from "@/components/budgets/budget-card";
import { BudgetDialog } from "@/components/budgets/budget-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Target, RefreshCw } from "lucide-react";
import { Budget } from "@/types";
import { formatCurrency, formatMonth } from "@/lib/utils";
import { t, formatTemplate } from "@/lib/i18n";

export default function BudgetsPage() {
  const { user } = useDashboard();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);

  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const [month, setMonth] = useState(currentMonthStr);

  const fetchBudgets = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/budgets?month=${month}`);
      if (res.ok) {
        const data = await res.json();
        setBudgets(data.budgets);
      }
    } catch (err) {
      console.error("Budgets fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, [month]);

  const currency = user?.currency || "USD";

  const totalBudgeted = budgets.reduce((acc, curr) => acc + curr.amount, 0);
  const totalSpent = budgets.reduce((acc, curr) => acc + (curr.spent || 0), 0);
  const overallPercentage =
    totalBudgeted > 0 ? Math.round((totalSpent / totalBudgeted) * 100) : 0;

  const handleEdit = (b: Budget) => {
    setSelectedBudget(b);
    setDialogOpen(true);
  };

  const handleCreate = () => {
    setSelectedBudget(null);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {t.budgets.title}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {formatTemplate(t.budgets.subtitle, { month: formatMonth(month) })}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchBudgets}
            className="gap-2 text-xs"
            disabled={isLoading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            {t.actions.refresh}
          </Button>
          <Button
            variant="gradient"
            size="sm"
            onClick={handleCreate}
            className="gap-2 text-xs font-semibold shadow-sm"
          >
            <Plus className="h-4 w-4" />
            {t.actions.setBudget}
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <span className="text-xs font-medium text-muted-foreground uppercase">
              {t.budgets.totalAllocation}
            </span>
            <p className="text-2xl font-bold text-foreground mt-2">
              {formatCurrency(totalBudgeted, currency)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {formatTemplate(t.budgets.totalAllocationSub, { count: budgets.length })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <span className="text-xs font-medium text-muted-foreground uppercase">
              {t.budgets.actualSpent}
            </span>
            <p
              className={`text-2xl font-bold mt-2 ${
                totalSpent > totalBudgeted ? "text-red-400" : "text-foreground"
              }`}
            >
              {formatCurrency(totalSpent, currency)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {overallPercentage}% {t.budgets.used}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <span className="text-xs font-medium text-muted-foreground uppercase">
              {t.budgets.remainingBuffer}
            </span>
            <p
              className={`text-2xl font-bold mt-2 ${
                totalBudgeted - totalSpent >= 0
                  ? "text-emerald-400"
                  : "text-red-400"
              }`}
            >
              {formatCurrency(totalBudgeted - totalSpent, currency)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {totalBudgeted - totalSpent >= 0 ? t.budgets.underBudget : t.budgets.overTotal}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Budget Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-muted-foreground mx-auto mb-4">
            <Target className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-foreground">
            {t.budgets.noBudgets}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto mb-6">
            {t.budgets.noBudgetsDesc}
          </p>
          <Button variant="gradient" size="sm" onClick={handleCreate}>
            <Plus className="h-4 w-4 mr-2" />
            {t.actions.setFirstBudget}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((b) => (
            <BudgetCard
              key={b.id}
              budget={b}
              currency={currency}
              onEdit={handleEdit}
            />
          ))}
        </div>
      )}

      {/* Budget Edit/Create Dialog */}
      <BudgetDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        budgetToEdit={selectedBudget}
        currentMonth={month}
        onSaved={fetchBudgets}
      />
    </div>
  );
}
