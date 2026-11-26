"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Transaction } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { AlertTriangle } from "lucide-react";
import { t, getCategoryLabel } from "@/lib/i18n";

interface DeleteConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: Transaction | null;
  onDeleted: () => void;
}

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  transaction,
  onDeleted,
}: DeleteConfirmDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { success, error } = useToast();

  if (!transaction) return null;

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/transactions/${transaction.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete transaction");
      }

      success(t.messages.txDeleted);
      onOpenChange(false);
      onDeleted();
    } catch (err: any) {
      error(err.message || t.messages.txDeleteFailed);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)} className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>{t.transactions.deleteTitle}</DialogTitle>
              <DialogDescription>
                {t.transactions.deleteDesc}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="rounded-lg border border-border bg-secondary/50 p-3 my-2 text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t.transactions.description}:</span>
            <span className="font-medium text-foreground">{transaction.description}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t.transactions.amount}:</span>
            <span className="font-semibold text-foreground">
              {formatCurrency(transaction.amount)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t.transactions.category}:</span>
            <span className="text-muted-foreground">{getCategoryLabel(transaction.category)}</span>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            {t.actions.cancel}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            isLoading={isLoading}
          >
            {t.actions.deletePermanently}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
