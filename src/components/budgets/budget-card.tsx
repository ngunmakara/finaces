import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, CATEGORY_COLORS } from "@/lib/utils";
import { Budget } from "@/types";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { t, getCategoryLabel, formatTemplate } from "@/lib/i18n";

interface BudgetCardProps {
  budget: Budget;
  currency?: string;
  onEdit: (budget: Budget) => void;
}

export function BudgetCard({
  budget,
  currency = "USD",
  onEdit,
}: BudgetCardProps) {
  const spent = budget.spent || 0;
  const percentage = Math.min(Math.round((spent / budget.amount) * 100), 100);
  const isOver = spent > budget.amount;
  const isNear = !isOver && percentage >= 85;
  const remaining = budget.amount - spent;
  const catColor = CATEGORY_COLORS[budget.category] || "#6366f1";

  return (
    <Card className="hover:border-zinc-700/80 transition-all cursor-pointer group" onClick={() => onEdit(budget)}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="h-3 w-3 rounded-full shrink-0"
              style={{ backgroundColor: catColor }}
            />
            <h4 className="font-semibold text-sm text-foreground truncate group-hover:text-indigo-400 transition-colors">
              {getCategoryLabel(budget.category)}
            </h4>
          </div>
          <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
            {t.budgets.edit}
          </span>
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <div>
            <span className="text-xl font-bold text-foreground">
              {formatCurrency(spent, currency)}
            </span>
            <span className="text-xs text-muted-foreground ml-1.5">
              of {formatCurrency(budget.amount, currency)}
            </span>
          </div>

          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              isOver
                ? "bg-red-500/10 text-red-400 border border-red-500/20"
                : isNear
                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
            }`}
          >
            {percentage}%
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 h-2 w-full rounded-full bg-secondary overflow-hidden">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              isOver ? "bg-red-500" : isNear ? "bg-amber-500" : "bg-indigo-500"
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Status message */}
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            {isOver ? (
              <span className="text-red-400 flex items-center gap-1 font-medium">
                <AlertCircle className="h-3 w-3" />
                {formatTemplate(t.budgets.overBy, { amount: formatCurrency(Math.abs(remaining), currency) })}
              </span>
            ) : (
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                {formatTemplate(t.budgets.remaining, { amount: formatCurrency(remaining, currency) })}
              </span>
            )}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
