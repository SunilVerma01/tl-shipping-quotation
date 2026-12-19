"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Ship } from "lucide-react";

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/quotations": "Quotations",
  "/settings": "Settings",
  "/settings/company": "Company profile",
  "/settings/currency": "Currency settings",
};

export function AppHeader() {
  const pathname = usePathname();
  const title =
    pathname === "/quotations/create"
      ? "New quotation"
      : pathname.endsWith("/edit")
        ? "Edit quotation"
        : pathname.startsWith("/quotations/")
          ? "Quotation details"
          : pageTitles[pathname] ?? "Workspace";

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex h-[76px] items-center justify-between px-4 sm:px-7">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-[#102e50] text-orange-300 lg:hidden">
            <Ship size={19} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">{title}</p>
            <p className="hidden text-xs text-slate-500 sm:block">
              Shipping quotation management
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 sm:inline-flex">
            Saved locally
          </span>
          <Link
            href="/quotations/create"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#153b62] px-3.5 text-sm font-medium text-white transition hover:bg-[#0f2d4d]"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">New quotation</span>
            <span className="sm:hidden">New</span>
          </Link>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 lg:hidden">
        {[
          ["Dashboard", "/dashboard"],
          ["Quotations", "/quotations"],
          ["Company", "/settings/company"],
          ["Settings", "/settings"],
        ].map(([label, href]) => (
          <Link
            key={href}
            href={href}
            className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium ${
              pathname === href
                ? "bg-blue-50 text-[#153b62]"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
