"use client";

import React, { useState } from "react";
import { Transaction } from "@/types";
import { formatCurrency, formatDate, CATEGORY_COLORS } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { t, getCategoryLabel } from "@/lib/i18n";

interface TransactionTableProps {
  transactions: Transaction[];
  currency?: string;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
}

const ITEMS_PER_PAGE = 8;

export function TransactionTable({
  transactions,
  currency = "USD",
  onEdit,
  onDelete,
}: TransactionTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(transactions.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedTransactions = transactions.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-12 text-center shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-muted-foreground mb-4">
          <ArrowDownLeft className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-foreground">
          {t.transactions.noFound}
        </h3>
        <p className="text-sm text-muted-foreground mt-1 max-w-sm">
          {t.transactions.noFoundDesc}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-secondary/40 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4">{t.transactions.colTransaction}</th>
              <th className="py-3 px-4">{t.transactions.colCategory}</th>
              <th className="py-3 px-4">{t.transactions.colDate}</th>
              <th className="py-3 px-4 text-right">{t.transactions.colAmount}</th>
              <th className="py-3 px-4 text-right">{t.transactions.colActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {paginatedTransactions.map((tx) => {
              const isIncome = tx.type === "INCOME";
              const catColor = CATEGORY_COLORS[tx.category] || "#71717a";

              return (
                <tr
                  key={tx.id}
                  className="hover:bg-secondary/40 transition-colors group"
                >
                  {/* Title & Notes */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          isIncome
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-zinc-800 text-zinc-300 border border-zinc-700/60"
                        }`}
                      >
                        {isIncome ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate max-w-xs">
                          {tx.description}
                        </p>
                        {tx.notes && (
                          <p className="text-xs text-muted-foreground truncate max-w-xs mt-0.5">
                            {tx.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-secondary text-foreground">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: catColor }}
                      />
                      {getCategoryLabel(tx.category)}
                    </span>
                  </td>

                  {/* Date */}
                  <td className="py-3 px-4 text-xs text-muted-foreground whitespace-nowrap">
                    {formatDate(tx.date)}
                  </td>

                  {/* Amount */}
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <span
                      className={`font-semibold ${
                        isIncome ? "text-emerald-400" : "text-foreground"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {formatCurrency(tx.amount, currency)}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onEdit(tx)}
                        className="p-1.5 rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                        title={t.actions.edit}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => onDelete(tx)}
                        className="p-1.5 rounded-md text-muted-foreground hover:bg-red-500/10 hover:text-red-400 transition-colors"
                        title={t.actions.delete}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
          <span>
            {t.transactions.showing} <strong className="text-foreground">{startIndex + 1}</strong> {t.transactions.to}{" "}
            <strong className="text-foreground">
              {Math.min(startIndex + ITEMS_PER_PAGE, transactions.length)}
            </strong>{" "}
            {t.transactions.of} <strong className="text-foreground">{transactions.length}</strong> {t.transactions.items}
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="h-7 w-7 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-foreground font-medium">
              {t.transactions.page} {currentPage} {t.transactions.ofPages} {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="h-7 w-7 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
