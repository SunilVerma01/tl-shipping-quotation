import { Suspense } from "react";
import { QuotationDetailsRoute } from "@/components/quotations/QuotationDetailsRoute";

export default function QuotationDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading quotation…
        </div>
      }
    >
      <QuotationDetailsRoute />
    </Suspense>
  );
}
