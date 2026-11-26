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
import { Transaction, TransactionType } from "@/types";
import { DEFAULT_CATEGORIES } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { t, getCategoryLabel } from "@/lib/i18n";

interface TransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transactionToEdit?: Transaction | null;
  onSaved: () => void;
}

export function TransactionDialog({
  open,
  onOpenChange,
  transactionToEdit,
  onSaved,
}: TransactionDialogProps) {
  const isEditing = Boolean(transactionToEdit);
  const { success, error } = useToast();

  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Reset or populate fields on open/edit
  useEffect(() => {
    if (transactionToEdit) {
      setType(transactionToEdit.type);
      setAmount(transactionToEdit.amount.toString());
      setCategory(transactionToEdit.category);
      const d = new Date(transactionToEdit.date);
      setDate(d.toISOString().split("T")[0]);
      setDescription(transactionToEdit.description);
      setNotes(transactionToEdit.notes || "");
    } else {
      setType("EXPENSE");
      setAmount("");
      setCategory(DEFAULT_CATEGORIES.EXPENSE[0]);
      setDate(new Date().toISOString().split("T")[0]);
      setDescription("");
      setNotes("");
    }
  }, [transactionToEdit, open]);

  // Adjust default category when type flips
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    const available = DEFAULT_CATEGORIES[newType];
    if (!available.includes(category)) {
      setCategory(available[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      error(t.messages.invalidAmount);
      return;
    }
    if (!description.trim()) {
      error(t.messages.invalidDescription);
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        type,
        amount: parseFloat(amount),
        category,
        date: new Date(date).toISOString(),
        description: description.trim(),
        notes: notes.trim() || null,
      };

      const url = isEditing
        ? `/api/transactions/${transactionToEdit?.id}`
        : "/api/transactions";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save transaction");
      }

      success(isEditing ? t.messages.txUpdated : t.messages.txAdded);
      onOpenChange(false);
      onSaved();
    } catch (err: any) {
      error(err.message || t.messages.txSaveFailed);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? t.transactions.editTitle : t.transactions.newTitle}
          </DialogTitle>
          <DialogDescription>
            {isEditing ? t.transactions.editDesc : t.transactions.newDesc}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Toggle Tabs */}
          <div className="flex rounded-lg bg-secondary p-1 border border-border">
            <button
              type="button"
              onClick={() => handleTypeChange("EXPENSE")}
              className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-all ${
                type === "EXPENSE"
                  ? "bg-red-500/15 text-red-400 shadow-sm border border-red-500/20"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.transactions.expense}
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange("INCOME")}
              className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-all ${
                type === "INCOME"
                  ? "bg-emerald-500/15 text-emerald-400 shadow-sm border border-emerald-500/20"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.transactions.income}
            </button>
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">
                {t.transactions.amount}
              </label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">
                {t.transactions.date}
              </label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">
              {t.transactions.category}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 text-foreground"
            >
              {DEFAULT_CATEGORIES[type].map((cat) => (
                <option key={cat} value={cat}>
                  {getCategoryLabel(cat)}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">
              {t.transactions.description}
            </label>
            <Input
              type="text"
              placeholder={t.transactions.descPlaceholder}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">
              {t.transactions.notes}
            </label>
            <textarea
              placeholder={t.transactions.notesPlaceholder}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="flex w-full rounded-lg border border-border bg-background px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 text-foreground resize-none"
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
              {isEditing ? t.actions.saveChanges : t.actions.createTransaction}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
