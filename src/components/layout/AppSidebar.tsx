"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  FileText,
  LayoutDashboard,
  Settings2,
  Ship,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Quotations", href: "/quotations", icon: FileText },
  { label: "Company profile", href: "/settings/company", icon: Ship },
  { label: "Currencies", href: "/settings/currency", icon: ArrowLeftRight },
  { label: "Settings & backup", href: "/settings", icon: Settings2 },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white lg:flex lg:flex-col">
      <Link href="/dashboard" className="flex h-[76px] items-center gap-3 px-6">
        <span className="flex size-10 items-center justify-center rounded-xl bg-[#102e50] text-orange-300">
          <Ship size={21} strokeWidth={2.2} />
        </span>
        <span>
          <span className="block text-sm font-bold tracking-wide text-slate-900">
            TEAM LEADER
          </span>
          <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.18em] text-slate-500">
            Logistics workspace
          </span>
        </span>
      </Link>

      <div className="px-4 pt-7">
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
          Workspace
        </p>
        <nav className="space-y-1">
          {navigation.map(({ label, href, icon: Icon }) => {
            const active =
              pathname === href ||
              (href !== "/dashboard" && pathname.startsWith(`${href}/`));
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-blue-50 text-[#153b62]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-950",
                )}
              >
                <Icon size={17} />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-100 p-5">
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-semibold text-slate-800">Local workspace</p>
          <p className="mt-1.5 text-xs leading-5 text-slate-500">
            Your quotations are saved in this browser only.
          </p>
        </div>
      </div>
    </aside>
  );
}
