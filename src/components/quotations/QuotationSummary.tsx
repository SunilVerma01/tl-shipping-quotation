import { formatINR } from "@/lib/calculations/quotation-calculator";

interface QuotationSummaryProps {
  taxable: number;
  gst: number;
  total: number;
  compact?: boolean;
}

export function QuotationSummary({
  taxable,
  gst,
  total,
  compact = false,
}: QuotationSummaryProps) {
  return (
    <div className={`grid gap-3 ${compact ? "grid-cols-1" : "sm:grid-cols-3"}`}>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-medium text-slate-500">Taxable amount</p>
        <p className={`mt-2 font-semibold text-slate-900 ${compact ? "text-base" : "text-lg"}`}>
          {formatINR(taxable)}
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-medium text-slate-500">Total GST</p>
        <p className={`mt-2 font-semibold text-slate-900 ${compact ? "text-base" : "text-lg"}`}>
          {formatINR(gst)}
        </p>
      </div>
      <div
        className="rounded-xl border border-amber-300 bg-amber-100 p-4"
      >
        <p className="text-xs font-semibold text-amber-900">Grand total (INR)</p>
        <p className={`mt-2 font-bold text-slate-950 ${compact ? "text-lg" : "text-xl"}`}>
          {formatINR(total)}
        </p>
      </div>
    </div>
  );
}
