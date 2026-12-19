"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { QuotationActions } from "@/components/quotations/QuotationActions";
import { QuotationSummary } from "@/components/quotations/QuotationSummary";
import { PageHeader } from "@/components/shared/PageHeader";
import { deleteQuotation, getCompanySettings, getQuotationById } from "@/lib/storage/local-storage";
import type { CompanySettings } from "@/types/company";
import type { Quotation } from "@/types/quotation";

function DisplayField({ label, value }: { label: string; value?: string | number }) {
  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-slate-800">{value || "—"}</p>
    </div>
  );
}

export function QuotationDetails({ id }: { id: string }) {
  const router = useRouter();
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [company, setCompany] = useState<CompanySettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const current = getQuotationById(id);
        if (!current) {
          setError("This quotation is not saved in this browser.");
          return;
        }
        setQuotation(current);
        setCompany(getCompanySettings());
        setError(null);
      } catch (caught) {
        setError(
          caught instanceof Error
            ? caught.message
            : "Quotation details could not be loaded.",
        );
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [id]);

  const remove = () => {
    if (!quotation) return;
    try {
      deleteQuotation(quotation.id);
      toast.success("Quotation deleted.");
      router.push("/quotations");
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Quotation could not be deleted.",
      );
    }
  };

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {error}
        <Link href="/quotations" className="ml-2 font-semibold underline">
          Return to quotations
        </Link>
      </div>
    );
  }
  if (!quotation || !company) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
        Loading quotation…
      </div>
    );
  }

  const containerSummary = quotation.shipment.containers
    .map((container) => `${container.type || "Container"} × ${container.quantity}`)
    .join(", ");
  const details = [
    { label: "Shipper", value: quotation.shipper },
    { label: "Consignee", value: quotation.consignee },
    { label: "Shipment", value: quotation.shipmentType },
    { label: "Category", value: quotation.quotationType },
    { label: "Container", value: containerSummary || quotation.shipment.container },
    {
      label: "Gross weight",
      value:
        quotation.shipment.grossWeight !== undefined
          ? `${quotation.shipment.grossWeight} ${quotation.shipment.weightUnit}`
          : undefined,
    },
    { label: "Vessel", value: quotation.shipment.vessel },
    { label: "Vessel date", value: quotation.shipment.vesselDate },
    { label: "POR", value: quotation.shipment.por },
    { label: "POL", value: quotation.shipment.pol },
    { label: "POD", value: quotation.shipment.pod },
    { label: "Routing", value: quotation.shipment.routing },
    {
      label: "Packages",
      value: quotation.shipment.packages
        ? `${quotation.shipment.packages} ${quotation.shipment.packageType}`
        : undefined,
    },
    {
      label: "Volume",
      value:
        quotation.shipment.volume !== undefined
          ? `${quotation.shipment.volume} CBM`
          : undefined,
    },
    {
      label: "Chargeable weight",
      value: quotation.shipment.chargeableWeight,
    },
    {
      label: "Air route",
      value:
        quotation.shipment.airportDeparture || quotation.shipment.airportDestination
          ? `${quotation.shipment.airportDeparture || "—"} → ${quotation.shipment.airportDestination || "—"}`
          : undefined,
    },
    { label: "Airline", value: quotation.shipment.airline },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={`${quotation.quotationType} · ${quotation.shipmentType}`}
        title={quotation.quotationNumber}
        description={`Created ${new Date(quotation.createdAt).toLocaleDateString("en-IN")} · Last updated ${new Date(quotation.updatedAt).toLocaleDateString("en-IN")}`}
        actions={
          <>
            <Link
              href="/quotations"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={15} />
              Back
            </Link>
            <Link
              href={`/quotations/${quotation.id}/edit`}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#153b62] px-3 text-sm font-semibold text-white hover:bg-[#0f2d4d]"
            >
              <Pencil size={15} />
              Edit
            </Link>
          </>
        }
      />

      <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
            <span>
              <span className="text-slate-400">Date</span>{" "}
              <strong className="font-medium text-slate-800">
                {quotation.quotationDate}
              </strong>
            </span>
            <span>
              <span className="text-slate-400">Valid until</span>{" "}
              <strong className="font-medium text-slate-800">
                {quotation.validUntil}
              </strong>
            </span>
            <span>
              <span className="text-slate-400">Status</span>{" "}
              <strong className="font-medium text-slate-800">
                {quotation.status}
              </strong>
            </span>
          </div>
          <QuotationActions quotation={quotation} company={company} />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 font-semibold text-slate-900">
              Shipment information
            </h2>
            <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
              {details.map((field) => (
                <DisplayField
                  key={field.label}
                  label={field.label}
                  value={field.value}
                />
              ))}
              {quotation.shipmentType === "HAZ" && (
                <>
                  <DisplayField
                    label="UN number"
                    value={quotation.shipment.hazDetails.unNumber}
                  />
                  <DisplayField
                    label="IMO class"
                    value={quotation.shipment.hazDetails.imoClass}
                  />
                  <DisplayField
                    label="Packing group"
                    value={quotation.shipment.hazDetails.packingGroup}
                  />
                  <DisplayField
                    label="MSDS"
                    value={
                      quotation.shipment.hazDetails.msdsAvailable
                        ? "Available"
                        : "Not available"
                    }
                  />
                  <DisplayField
                    label="Cargo"
                    value={quotation.shipment.cargoDescription}
                  />
                  <DisplayField
                    label="Special handling"
                    value={quotation.shipment.hazDetails.specialHandling}
                  />
                </>
              )}
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="font-semibold text-slate-900">Charges</h2>
              <p className="mt-1 text-xs text-slate-500">
                Fixed quotation format · amounts in INR
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-[850px] w-full text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3 text-center">S.No.</th>
                    <th className="px-4 py-3">Particular</th>
                    <th className="px-4 py-3 text-right">Based On</th>
                    <th className="px-4 py-3 text-right">Ex. Rate</th>
                    <th className="px-4 py-3 text-right">Qty.</th>
                    <th className="px-4 py-3 text-right">GST</th>
                    <th className="px-4 py-3 text-right">Taxable Amount</th>
                    <th className="px-4 py-3 text-right">GST Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {quotation.charges.map((charge) => (
                    <tr key={charge.id} className="border-t border-slate-100">
                      <td className="px-4 py-3 text-center text-slate-500">
                        {charge.serialNumber}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {charge.particular || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-600">
                        {charge.basedOn.toLocaleString("en-IN")} {charge.currency}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600">
                        {charge.exchangeRate.toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600">
                        {charge.quantity}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600">
                        {charge.gstPercentage}%
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700">
                        {charge.taxableAmount.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700">
                        {charge.gstAmount.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {(quotation.notes || quotation.terms) && (
            <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-2">
              {quotation.notes && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Notes</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {quotation.notes}
                  </p>
                </div>
              )}
              {quotation.terms && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Terms & conditions
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {quotation.terms}
                  </p>
                </div>
              )}
            </section>
          )}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="text-sm font-medium text-red-700 hover:underline"
            >
              Delete quotation
            </button>
          </div>
        </div>
        <aside className="space-y-4 xl:sticky xl:top-32">
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">
              Calculation summary
            </h2>
            <QuotationSummary
              taxable={quotation.totalTaxableAmount}
              gst={quotation.totalGstAmount}
              total={quotation.grandTotal}
              compact
            />
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this quotation?"
        description={`This will permanently remove ${quotation.quotationNumber} from this browser.`}
        confirmLabel="Delete quotation"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={remove}
      />
    </div>
  );
}
