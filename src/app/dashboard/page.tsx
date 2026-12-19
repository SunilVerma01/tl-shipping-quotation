"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ArrowRight, Pencil, Plus, Search } from "lucide-react";
import { QuotationActions } from "@/components/quotations/QuotationActions";
import { StatisticsCards } from "@/components/dashboard/StatisticsCards";
import { PageHeader } from "@/components/shared/PageHeader";
import { useQuotations } from "@/features/quotations/hooks/useQuotations";
import { getCompanySettings } from "@/lib/storage/local-storage";
import type { CompanySettings } from "@/types/company";

function formatDate(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? value : format(date, "dd MMM yyyy");
}

function getLocalToday(): string {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: "bg-slate-100 text-slate-700",
    SENT: "bg-blue-50 text-blue-700",
    ACCEPTED: "bg-emerald-50 text-emerald-700",
    REJECTED: "bg-red-50 text-red-700",
    EXPIRED: "bg-amber-50 text-amber-800",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[status] ?? styles.DRAFT}`}
    >
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

export default function DashboardPage() {
  const { quotations, ready, error } = useQuotations();
  const [company, setCompany] = useState<CompanySettings | null>(null);
  const [companyError, setCompanyError] = useState<string | null>(null);
  const [today, setToday] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setToday(getLocalToday());
      try {
        setCompany(getCompanySettings());
        setCompanyError(null);
      } catch (caught) {
        setCompanyError(
          caught instanceof Error
            ? caught.message
            : "Company profile could not be loaded.",
        );
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const recent = quotations.slice(0, 6);
  return (
    <div>
      <PageHeader
        eyebrow="Shipping operations"
        title="Good day. Here’s your workspace."
        description="A clear view of your quotation pipeline and recent customer activity."
        actions={
          <>
            <Link
              href="/quotations"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Search size={15} />
              View quotations
            </Link>
            <Link
              href="/quotations/create"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#153b62] px-4 text-sm font-semibold text-white hover:bg-[#0f2d4d]"
            >
              <Plus size={16} />
              Create quotation
            </Link>
          </>
        }
      />

      {(error || companyError) && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error || companyError}
        </div>
      )}

      <StatisticsCards quotations={quotations} today={today} />

      <section className="mt-7 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Recent quotations</h2>
            <p className="mt-1 text-xs text-slate-500">
              Latest updates from your local quotation history
            </p>
          </div>
          <Link
            href="/quotations"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#153b62] hover:underline"
          >
            View all <ArrowRight size={15} />
          </Link>
        </div>
        {!ready ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading your quotations…
          </div>
        ) : recent.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
              <Search size={21} />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">
              No quotations yet
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
              Create your first import or export quotation. It will be saved in
              this browser.
            </p>
            <Link
              href="/quotations/create"
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-[#153b62] px-3.5 text-sm font-semibold text-white"
            >
              <Plus size={15} />
              Create quotation
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full text-left">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Quotation</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Shipper</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Shipment</th>
                  <th className="px-4 py-3 text-right">Grand total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((quotation) => {
                  const expired =
                    quotation.validUntil < today &&
                    quotation.status !== "ACCEPTED" &&
                    quotation.status !== "REJECTED";
                  const status = expired ? "EXPIRED" : quotation.status;
                  return (
                    <tr
                      key={quotation.id}
                      className="border-t border-slate-100 text-sm"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/quotations/${quotation.id}`}
                          className="font-semibold text-[#153b62] hover:underline"
                        >
                          {quotation.quotationNumber}
                        </Link>
                        <span className="mt-1 block text-xs text-slate-500">
                          {quotation.quotationType}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {formatDate(quotation.quotationDate)}
                      </td>
                      <td className="max-w-48 truncate px-4 py-3.5 text-slate-700">
                        {quotation.shipper || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {quotation.shipment.pol || "—"} →{" "}
                        {quotation.shipment.pod || "—"}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {quotation.shipmentType}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-slate-900">
                        ₹
                        {quotation.grandTotal.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end">
                          <Link
                            href={`/quotations/${quotation.id}/edit`}
                            className="mr-1 inline-flex size-9 items-center justify-center rounded-md text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                            aria-label="Edit quotation"
                            title="Edit quotation"
                          >
                            <Pencil size={15} />
                          </Link>
                          {company && (
                            <QuotationActions
                              quotation={quotation}
                              company={company}
                              compact
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
