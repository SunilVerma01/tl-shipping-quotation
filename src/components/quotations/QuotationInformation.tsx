"use client";

import type { Quotation, QuotationType, ShipmentType } from "@/types/quotation";

const fieldClass =
  "mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function Field({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs font-medium text-slate-600">
      {label}
      {required && (
        <span className="ml-1 text-red-600" aria-hidden="true">
          *
        </span>
      )}
      {children}
    </label>
  );
}

export function QuotationInformation({
  quotation,
  onChange,
}: {
  quotation: Quotation;
  onChange: (quotation: Quotation) => void;
}) {
  const update = (patch: Partial<Quotation>) =>
    onChange({ ...quotation, ...patch });

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900">Quotation information</h2>
          <p className="mt-1 text-xs text-slate-500">
            Reference, category and validity details
          </p>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#153b62]">
          {quotation.quotationNumber}
        </span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Field label="Quotation number">
          <input
            value={quotation.quotationNumber}
            readOnly
            className={`${fieldClass} bg-slate-50 font-medium`}
          />
        </Field>
        <Field label="Quotation date">
          <input
            type="date"
            required
            value={quotation.quotationDate}
            onChange={(event) => update({ quotationDate: event.target.value })}
            className={fieldClass}
          />
        </Field>
        <Field label="Valid until">
          <input
            type="date"
            required
            value={quotation.validUntil}
            onChange={(event) => update({ validUntil: event.target.value })}
            className={fieldClass}
          />
        </Field>
        <Field label="Status">
          <select
            value={quotation.status}
            onChange={(event) =>
              update({
                status: event.target.value as Quotation["status"],
              })
            }
            className={fieldClass}
          >
            {["DRAFT", "SENT", "ACCEPTED", "REJECTED"].map((status) => (
              <option key={status} value={status}>
                {status.charAt(0) + status.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Category">
          <select
            value={quotation.quotationType}
            onChange={(event) =>
              update({
                quotationType: event.target.value as QuotationType,
              })
            }
            className={fieldClass}
          >
            <option value="IMPORT">Import</option>
            <option value="EXPORT">Export</option>
          </select>
        </Field>
        <Field label="Shipment type">
          <select
            value={quotation.shipmentType}
            onChange={(event) =>
              update({
                shipmentType: event.target.value as ShipmentType,
              })
            }
            className={fieldClass}
          >
            <option value="FCL">FCL</option>
            <option value="LCL">LCL</option>
            <option value="AIR">Air</option>
            <option value="HAZ">Hazardous (HAZ)</option>
          </select>
        </Field>
        <Field label="Reference number">
          <input
            value={quotation.referenceNumber}
            onChange={(event) => update({ referenceNumber: event.target.value })}
            className={fieldClass}
            placeholder="Optional"
          />
        </Field>
        <Field label="Sales person">
          <input
            value={quotation.salesPerson}
            onChange={(event) => update({ salesPerson: event.target.value })}
            className={fieldClass}
            placeholder="Sales contact"
          />
        </Field>
        <Field label="Shipper" required>
          <input
            required
            value={quotation.shipper}
            onChange={(event) => update({ shipper: event.target.value })}
            className={fieldClass}
            placeholder="Company / customer name"
          />
        </Field>
        <Field label="Consignee">
          <input
            value={quotation.consignee}
            onChange={(event) => update({ consignee: event.target.value })}
            className={fieldClass}
            placeholder="Consignee name"
          />
        </Field>
      </div>
    </section>
  );
}
