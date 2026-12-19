import { Suspense } from "react";
import { EditQuotationRoute } from "@/components/quotations/EditQuotationRoute";

export default function EditQuotationPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading quotation…
        </div>
      }
    >
      <EditQuotationRoute />
    </Suspense>
  );
}
