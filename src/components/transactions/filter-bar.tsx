"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { DEFAULT_CATEGORIES } from "@/lib/utils";
import { t, getCategoryLabel } from "@/lib/i18n";

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  typeFilter: string;
  onTypeFilterChange: (type: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (category: string) => void;
  sortBy: string;
  onSortByChange: (sort: string) => void;
  onReset: () => void;
}

export function FilterBar({
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  sortBy,
  onSortByChange,
  onReset,
}: FilterBarProps) {
  const allCategories = [
    ...DEFAULT_CATEGORIES.EXPENSE,
    ...DEFAULT_CATEGORIES.INCOME,
  ];
  const uniqueCategories = Array.from(new Set(allCategories));

  const hasFilters =
    search || typeFilter !== "ALL" || categoryFilter !== "ALL" || sortBy !== "date_desc";

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t.transactions.searchPlaceholder}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Type Filter */}
        <div>
          <select
            value={typeFilter}
            onChange={(e) => onTypeFilterChange(e.target.value)}
            className="flex h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 text-foreground"
          >
            <option value="ALL">{t.transactions.allTypes}</option>
            <option value="EXPENSE">{t.transactions.expensesOnly}</option>
            <option value="INCOME">{t.transactions.incomeOnly}</option>
          </select>
        </div>

        {/* Category Filter */}
        <div>
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            className="flex h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 text-foreground"
          >
            <option value="ALL">{t.transactions.allCategories}</option>
            {uniqueCategories.map((cat) => (
              <option key={cat} value={cat}>
                {getCategoryLabel(cat)}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Filter */}
        <div>
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            className="flex h-9 w-full rounded-lg border border-border bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 text-foreground"
          >
            <option value="date_desc">{t.transactions.sortNewest}</option>
            <option value="date_asc">{t.transactions.sortOldest}</option>
            <option value="amount_desc">{t.transactions.sortAmountHigh}</option>
            <option value="amount_asc">{t.transactions.sortAmountLow}</option>
          </select>
        </div>
      </div>

      {hasFilters && (
        <div className="flex items-center justify-between pt-2 border-t border-border text-xs text-muted-foreground">
          <span>{t.transactions.activeFilters}</span>
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
          >
            <X className="h-3 w-3" />
            {t.actions.resetFilters}
          </button>
        </div>
      )}
    </div>
  );
}
