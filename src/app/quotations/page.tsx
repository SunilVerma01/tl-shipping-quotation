"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  Copy,
  FilePlus2,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { QuotationActions } from "@/components/quotations/QuotationActions";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PageHeader } from "@/components/shared/PageHeader";
import { useQuotations } from "@/features/quotations/hooks/useQuotations";
import { createQuotation } from "@/features/quotations/services/quotation-service";
import {
  deleteQuotation,
  getAppSettings,
  getCompanySettings,
  getCurrencySettings,
  saveQuotation,
} from "@/lib/storage/local-storage";
import type { CompanySettings } from "@/types/company";
import type { Quotation } from "@/types/quotation";

const fieldClass =
  "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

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

function StatusBadge({
  quotation,
  today,
}: {
  quotation: Quotation;
  today: string;
}) {
  const expired =
    Boolean(today) &&
    quotation.validUntil < today &&
    quotation.status !== "ACCEPTED" &&
    quotation.status !== "REJECTED";
  const status = expired ? "EXPIRED" : quotation.status;
  const styles: Record<string, string> = {
    DRAFT: "bg-slate-100 text-slate-700",
    SENT: "bg-blue-50 text-blue-700",
    ACCEPTED: "bg-emerald-50 text-emerald-700",
    REJECTED: "bg-red-50 text-red-700",
    EXPIRED: "bg-amber-50 text-amber-800",
  };
  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[status]}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

export default function QuotationsPage() {
  const { quotations, ready, error, refresh } = useQuotations();
  const [company, setCompany] = useState<CompanySettings | null>(null);
  const [companyError, setCompanyError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [shipment, setShipment] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [today, setToday] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Quotation | null>(null);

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

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return quotations.filter((quotation) => {
      const matchesSearch =
        !needle ||
        [
          quotation.quotationNumber,
          quotation.shipper,
          quotation.consignee,
          quotation.shipment.pol,
          quotation.shipment.pod,
          quotation.shipment.por,
        ].some((value) => value.toLowerCase().includes(needle));
      const matchesCategory =
        category === "ALL" || quotation.quotationType === category;
      const matchesShipment =
        shipment === "ALL" || quotation.shipmentType === shipment;
      const expired = Boolean(today) &&
        quotation.validUntil < today &&
        quotation.status !== "ACCEPTED" &&
        quotation.status !== "REJECTED";
      const matchesStatus =
        status === "ALL" ||
        (status === "EXPIRED" ? expired : quotation.status === status);
      const matchesFrom = !dateFrom || quotation.quotationDate >= dateFrom;
      const matchesTo = !dateTo || quotation.quotationDate <= dateTo;
      return (
        matchesSearch &&
        matchesCategory &&
        matchesShipment &&
        matchesStatus &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [quotations, search, category, shipment, status, dateFrom, dateTo, today]);

  const duplicate = (quotation: Quotation) => {
    try {
      const copy = createQuotation(
        quotation.quotationType,
        quotations,
        getAppSettings(),
        getCurrencySettings(),
        quotation,
      );
      saveQuotation(copy);
      refresh();
      toast.success(`Created ${copy.quotationNumber} as a new draft.`);
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Quotation could not be duplicated.",
      );
    }
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    try {
      deleteQuotation(pendingDelete.id);
      refresh();
      toast.success("Quotation deleted from this browser.");
      setPendingDelete(null);
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Quotation could not be deleted.",
      );
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Quotation management"
        title="Quotations"
        description="Search, filter and manage your locally saved import and export quotations."
        actions={
          <Link
            href="/quotations/create"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#153b62] px-4 text-sm font-semibold text-white hover:bg-[#0f2d4d]"
          >
            <FilePlus2 size={16} />
            New quotation
          </Link>
        }
      />

      {(error || companyError) && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error || companyError}
        </div>
      )}

      <section className="mb-5 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          <label className="relative sm:col-span-2 xl:col-span-2">
            <Search
              size={16}
              className="absolute left-3 top-3 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className={`${fieldClass} w-full pl-9`}
              placeholder="Search number, shipper, consignee or port"
              aria-label="Search quotations"
            />
          </label>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={`${fieldClass} w-full min-w-0`}
            aria-label="Filter by quotation category"
          >
            <option value="ALL">All categories</option>
            <option value="IMPORT">Import</option>
            <option value="EXPORT">Export</option>
          </select>
          <select
            value={shipment}
            onChange={(event) => setShipment(event.target.value)}
            className={`${fieldClass} w-full min-w-0`}
            aria-label="Filter by shipment type"
          >
            <option value="ALL">All shipments</option>
            <option value="FCL">FCL</option>
            <option value="LCL">LCL</option>
            <option value="AIR">Air</option>
            <option value="HAZ">HAZ</option>
          </select>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={`${fieldClass} w-full min-w-0`}
            aria-label="Filter by status"
          >
            <option value="ALL">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SENT">Sent</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="REJECTED">Rejected</option>
            <option value="EXPIRED">Expired</option>
          </select>
          <div className="grid min-w-0 grid-cols-2 gap-2 sm:col-span-2 xl:col-span-6">
            <span className="col-span-2 text-xs font-medium text-slate-500">
              Date range
            </span>
            <label className="min-w-0 text-xs text-slate-500">
              From
              <input
                type="date"
                value={dateFrom}
                onChange={(event) => setDateFrom(event.target.value)}
                className={`${fieldClass} mt-1 w-full min-w-0`}
                aria-label="Start date"
              />
            </label>
            <label className="min-w-0 text-xs text-slate-500">
              To
              <input
                type="date"
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
                className={`${fieldClass} mt-1 w-full min-w-0`}
                aria-label="End date"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("ALL");
                setShipment("ALL");
                setStatus("ALL");
                setDateFrom("");
                setDateTo("");
              }}
              className="col-span-2 justify-self-end whitespace-nowrap text-xs font-semibold text-blue-700 hover:underline"
            >
              Clear filters
            </button>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">Quotation history</h2>
            <p className="mt-1 text-xs text-slate-500">
              {filtered.length} {filtered.length === 1 ? "record" : "records"}
            </p>
          </div>
        </div>
        {!ready ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading saved quotations…
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Search size={20} />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">
              {quotations.length ? "No matching quotations" : "No quotations saved"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {quotations.length
                ? "Try changing or clearing the filters."
                : "Create a quotation to start building your history."}
            </p>
            {!quotations.length && (
              <Link
                href="/quotations/create"
                className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-[#153b62] px-3.5 text-sm font-semibold text-white"
              >
                <FilePlus2 size={15} />
                Create quotation
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[1180px] w-full text-left">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Quotation number</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Shipper</th>
                  <th className="px-4 py-3">Shipment</th>
                  <th className="px-4 py-3">POL → POD</th>
                  <th className="px-4 py-3">Vessel date</th>
                  <th className="px-4 py-3 text-right">Total (INR)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((quotation) => (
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
                    <td className="max-w-40 truncate px-4 py-3.5 text-slate-700">
                      {quotation.shipper || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {quotation.shipmentType}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      {quotation.shipment.pol || "—"} →{" "}
                      {quotation.shipment.pod || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      {quotation.shipment.vesselDate
                        ? formatDate(quotation.shipment.vesselDate)
                        : "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-slate-900">
                      {quotation.grandTotal.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge quotation={quotation} today={today} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/quotations/${quotation.id}/edit`}
                          className="rounded-md p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                          title="Edit quotation"
                          aria-label="Edit quotation"
                        >
                          <FilePlus2 size={16} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => duplicate(quotation)}
                          className="rounded-md p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                          title="Duplicate quotation"
                          aria-label="Duplicate quotation"
                        >
                          <Copy size={16} />
                        </button>
                        {company && (
                          <QuotationActions
                            quotation={quotation}
                            company={company}
                            compact
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => setPendingDelete(quotation)}
                          className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          title="Delete quotation"
                          aria-label="Delete quotation"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this quotation?"
        description={`This will permanently remove ${pendingDelete?.quotationNumber ?? "this quotation"} from this browser. Export a backup first if you need to keep a copy.`}
        confirmLabel="Delete quotation"
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
