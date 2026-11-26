"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Budget } from "@/types";
import { DEFAULT_CATEGORIES } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { t, getCategoryLabel } from "@/lib/i18n";

interface BudgetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budgetToEdit?: Budget | null;
  currentMonth: string;
  onSaved: () => void;
}

export function BudgetDialog({
  open,
  onOpenChange,
  budgetToEdit,
  currentMonth,
  onSaved,
}: BudgetDialogProps) {
  const { success, error } = useToast();
  const [category, setCategory] = useState(DEFAULT_CATEGORIES.EXPENSE[0]);
  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (budgetToEdit) {
      setCategory(budgetToEdit.category);
      setAmount(budgetToEdit.amount.toString());
    } else {
      setCategory(DEFAULT_CATEGORIES.EXPENSE[0]);
      setAmount("");
    }
  }, [budgetToEdit, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      error(t.messages.invalidBudgetAmount);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          amount: parseFloat(amount),
          month: currentMonth,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save budget");
      }

      success(t.messages.budgetSaved);
      onOpenChange(false);
      onSaved();
    } catch (err: any) {
      error(err.message || t.messages.budgetSaveFailed);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>
            {budgetToEdit ? t.budgets.editBudget : t.budgets.setBudget}
          </DialogTitle>
          <DialogDescription>
            {t.budgets.dialogDesc}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">
              {t.transactions.category}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={Boolean(budgetToEdit)}
              className="flex h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 text-foreground disabled:opacity-50"
            >
              {DEFAULT_CATEGORIES.EXPENSE.map((cat) => (
                <option key={cat} value={cat}>
                  {getCategoryLabel(cat)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">
              {t.budgets.monthlyLimit}
            </label>
            <Input
              type="number"
              step="1"
              placeholder="500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t.actions.cancel}
            </Button>
            <Button type="submit" variant="gradient" isLoading={isLoading}>
              {t.actions.saveBudget}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
