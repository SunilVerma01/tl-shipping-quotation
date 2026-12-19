import {
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  FileText,
  Plane,
  Ship,
  Timer,
  Truck,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Quotation } from "@/types/quotation";

const cards: {
  label: string;
  value: (quotes: Quotation[], today?: string) => number;
  icon: LucideIcon;
  tone: string;
}[] = [
  {
    label: "Total quotations",
    value: (quotes: Quotation[]) => quotes.length,
    icon: FileText,
    tone: "bg-blue-50 text-blue-700",
  },
  {
    label: "Imports",
    value: (quotes: Quotation[]) =>
      quotes.filter((quote) => quote.quotationType === "IMPORT").length,
    icon: ArrowDownToLine,
    tone: "bg-violet-50 text-violet-700",
  },
  {
    label: "Exports",
    value: (quotes: Quotation[]) =>
      quotes.filter((quote) => quote.quotationType === "EXPORT").length,
    icon: ArrowUpFromLine,
    tone: "bg-orange-50 text-orange-700",
  },
  {
    label: "Drafts",
    value: (quotes: Quotation[]) =>
      quotes.filter((quote) => quote.status === "DRAFT").length,
    icon: FileText,
    tone: "bg-slate-100 text-slate-700",
  },
  {
    label: "FCL",
    value: (quotes: Quotation[]) =>
      quotes.filter((quote) => quote.shipmentType === "FCL").length,
    icon: Ship,
    tone: "bg-cyan-50 text-cyan-700",
  },
  {
    label: "LCL",
    value: (quotes: Quotation[]) =>
      quotes.filter((quote) => quote.shipmentType === "LCL").length,
    icon: Truck,
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    label: "Air",
    value: (quotes: Quotation[]) =>
      quotes.filter((quote) => quote.shipmentType === "AIR").length,
    icon: Plane,
    tone: "bg-sky-50 text-sky-700",
  },
  {
    label: "HAZ",
    value: (quotes: Quotation[]) =>
      quotes.filter((quote) => quote.shipmentType === "HAZ").length,
    icon: Ship,
    tone: "bg-rose-50 text-rose-700",
  },
  {
    label: "Sent",
    value: (quotes: Quotation[]) =>
      quotes.filter((quote) => quote.status === "SENT").length,
    icon: Timer,
    tone: "bg-amber-50 text-amber-700",
  },
  {
    label: "Accepted",
    value: (quotes: Quotation[]) =>
      quotes.filter((quote) => quote.status === "ACCEPTED").length,
    icon: CheckCircle2,
    tone: "bg-green-50 text-green-700",
  },
  {
    label: "Rejected",
    value: (quotes: Quotation[]) =>
      quotes.filter((quote) => quote.status === "REJECTED").length,
    icon: XCircle,
    tone: "bg-red-50 text-red-700",
  },
  {
    label: "Expired",
    value: (quotes: Quotation[], today?: string) =>
      quotes.filter(
        (quote) =>
          quote.validUntil < (today ?? "") &&
          quote.status !== "ACCEPTED" &&
          quote.status !== "REJECTED",
      ).length,
    icon: Timer,
    tone: "bg-orange-50 text-orange-700",
  },
];

export function StatisticsCards({
  quotations,
  today,
}: {
  quotations: Quotation[];
  today: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <div
          key={label}
          className="rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <span className={`flex size-8 items-center justify-center rounded-lg ${tone}`}>
              <Icon size={16} />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
            {value(quotations, today)}
          </p>
        </div>
      ))}
    </div>
  );
}
