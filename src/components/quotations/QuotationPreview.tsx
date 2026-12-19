"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { generateQuotationPdf } from "@/lib/pdf/quotation-pdf";
import type { AppSettings, CompanySettings } from "@/types/company";
import type { Quotation } from "@/types/quotation";

export function QuotationPreview({
  quotation,
  company,
  settings,
  onClose,
}: {
  quotation: Quotation;
  company: CompanySettings;
  settings: AppSettings;
  onClose: () => void;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    const timer = window.setTimeout(() => {
      void generateQuotationPdf(quotation, company, settings)
        .then((doc) => {
          if (!active) return;
          objectUrl = URL.createObjectURL(doc.output("blob"));
          setUrl(objectUrl);
          setError(null);
        })
        .catch((caught: unknown) => {
          if (!active) return;
          setError(
            caught instanceof Error
              ? caught.message
              : "PDF preview could not be created.",
          );
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [company, quotation, settings]);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-2 sm:p-8">
      <section className="flex h-[calc(100vh-16px)] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:h-[92vh] sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">PDF preview</h2>
            <p className="text-xs text-slate-500">{quotation.quotationNumber}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close preview"
          >
            <X size={18} />
          </button>
        </div>
        {error ? (
          <p className="p-6 text-sm text-red-700">{error}</p>
        ) : url ? (
          <iframe
            src={url}
            title={`Preview of ${quotation.quotationNumber}`}
            className="min-h-0 flex-1"
          />
        ) : (
          <p className="p-6 text-sm text-slate-500">Preparing preview…</p>
        )}
      </section>
    </div>
  );
}
