"use client";

import { Suspense } from "react";
import type { ReactNode } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { AppSidebar } from "@/components/layout/AppSidebar";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#f5f7fa]">
      <Suspense fallback={<div className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block" />}>
        <AppSidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense fallback={<div className="h-[76px] shrink-0 border-b border-slate-200 bg-white" />}>
          <AppHeader />
        </Suspense>
        <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 sm:px-7 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
