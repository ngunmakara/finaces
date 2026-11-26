"use client";

import React, { useEffect, useState, createContext, useContext } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { TransactionDialog } from "@/components/transactions/transaction-dialog";
import { UserProfile } from "@/types";
import { t } from "@/lib/i18n";

interface DashboardContextType {
  user: UserProfile | null;
  refreshUser: () => Promise<void>;
  openNewTransactionModal: () => void;
  triggerRefresh: () => void;
  refreshCounter: number;
}

export const DashboardContext = createContext<DashboardContextType>({
  user: null,
  refreshUser: async () => {},
  openNewTransactionModal: () => {},
  triggerRefresh: () => {},
  refreshCounter: 0,
});

export const useDashboard = () => useContext(DashboardContext);

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [newTxModalOpen, setNewTxModalOpen] = useState(false);
  const [refreshCounter, setRefreshCounter] = useState(0);

  const fetchSession = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (!res.ok) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      setUser(data.user);
    } catch (err) {
      router.push("/login");
    } finally {
      setIsAuthLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
  }, [pathname]);

  const triggerRefresh = () => {
    setRefreshCounter((c) => c + 1);
  };

  if (isAuthLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-xs text-muted-foreground font-medium">
            {t.loadingWorkspace}
          </p>
        </div>
      </div>
    );
  }

  return (
    <DashboardContext.Provider
      value={{
        user,
        refreshUser: fetchSession,
        openNewTransactionModal: () => setNewTxModalOpen(true),
        triggerRefresh,
        refreshCounter,
      }}
    >
      <div className="flex h-screen w-full overflow-hidden bg-background">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex shrink-0">
          <Sidebar user={user} />
        </div>

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col overflow-y-auto">
          <Header
            user={user}
            onNewTransaction={() => setNewTxModalOpen(true)}
          />
          <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto pb-16">
            {children}
          </main>
        </div>

        {/* Global Quick Add Transaction Dialog */}
        <TransactionDialog
          open={newTxModalOpen}
          onOpenChange={setNewTxModalOpen}
          onSaved={triggerRefresh}
        />
      </div>
    </DashboardContext.Provider>
  );
}
