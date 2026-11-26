"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useDashboard } from "../layout";
import { TransactionTable } from "@/components/transactions/transaction-table";
import { FilterBar } from "@/components/transactions/filter-bar";
import { TransactionDialog } from "@/components/transactions/transaction-dialog";
import { DeleteConfirmDialog } from "@/components/transactions/delete-confirm-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, RefreshCw } from "lucide-react";
import { Transaction } from "@/types";
import { t } from "@/lib/i18n";

export default function TransactionsPage() {
  const { user, openNewTransactionModal, refreshCounter, triggerRefresh } =
    useDashboard();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("date_desc");

  // Dialog state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [transactionToEdit, setTransactionToEdit] = useState<Transaction | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);

  const fetchTransactions = useCallback(async () => {
    setIsLoading(true);
    try {
      let sortField = "date";
      let sortOrder = "desc";
      if (sortBy === "date_asc") {
        sortOrder = "asc";
      } else if (sortBy === "amount_desc") {
        sortField = "amount";
        sortOrder = "desc";
      } else if (sortBy === "amount_asc") {
        sortField = "amount";
        sortOrder = "asc";
      }

      const params = new URLSearchParams({
        sortBy: sortField,
        order: sortOrder,
      });

      if (search) params.append("search", search);
      if (typeFilter !== "ALL") params.append("type", typeFilter);
      if (categoryFilter !== "ALL") params.append("category", categoryFilter);

      const res = await fetch(`/api/transactions?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions);
      }
    } catch (err) {
      console.error("Fetch transactions error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [search, typeFilter, categoryFilter, sortBy]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions, refreshCounter]);

  const handleEdit = (tx: Transaction) => {
    setTransactionToEdit(tx);
    setEditModalOpen(true);
  };

  const handleDelete = (tx: Transaction) => {
    setTransactionToDelete(tx);
    setDeleteModalOpen(true);
  };

  const handleResetFilters = () => {
    setSearch("");
    setTypeFilter("ALL");
    setCategoryFilter("ALL");
    setSortBy("date_desc");
  };

  const currency = user?.currency || "USD";

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {t.transactions.title}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t.transactions.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchTransactions}
            className="gap-2 text-xs"
            disabled={isLoading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            {t.actions.refresh}
          </Button>
          <Button
            variant="gradient"
            size="sm"
            onClick={openNewTransactionModal}
            className="gap-2 text-xs font-semibold shadow-sm"
          >
            <Plus className="h-4 w-4" />
            {t.actions.addTransaction}
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        onReset={handleResetFilters}
      />

      {/* Transactions Table */}
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <TransactionTable
          transactions={transactions}
          currency={currency}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {/* Edit Modal */}
      <TransactionDialog
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        transactionToEdit={transactionToEdit}
        onSaved={() => {
          fetchTransactions();
          triggerRefresh();
        }}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmDialog
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        transaction={transactionToDelete}
        onDeleted={() => {
          fetchTransactions();
          triggerRefresh();
        }}
      />
    </div>
  );
}
