"use client";

import { Plus, Trash2 } from "lucide-react";
import { ChargeRow } from "@/components/quotations/ChargeRow";
import { formatINR } from "@/lib/calculations/quotation-calculator";
import type { CurrencyOption } from "@/types/company";
import type { Charge } from "@/types/quotation";

interface ChargesTableProps {
  charges: Charge[];
  suggestions: string[];
  currencies: CurrencyOption[];
  gstRates: number[];
  onChange: (charges: Charge[]) => void;
  onAdd: () => void;
}

export function ChargesTable({
  charges,
  suggestions,
  currencies,
  gstRates,
  onChange,
  onAdd,
}: ChargesTableProps) {
  const updateAt = (index: number, charge: Charge) => {
    onChange(charges.map((item, itemIndex) => (itemIndex === index ? charge : item)));
  };

  const removeAt = (index: number) => {
    onChange(
      charges
        .filter((_, itemIndex) => itemIndex !== index)
        .map((charge, itemIndex) => ({
          ...charge,
          serialNumber: itemIndex + 1,
        })),
    );
  };

  const numberValue = (value: string) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  };

  const inputClass =
    "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-slate-900">Charges</h2>
          <p className="mt-1 text-xs text-slate-500">
            Fixed columns · amounts and taxes are calculated automatically
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#153b62] px-3.5 text-sm font-medium text-white hover:bg-[#0f2d4d]"
        >
          <Plus size={16} />
          Add charge
        </button>
      </div>
      <div className="hidden w-full overflow-hidden md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <colgroup>
            <col style={{ width: "5%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "17%" }} />
            <col style={{ width: "9%" }} />
            <col style={{ width: "7%" }} />
            <col style={{ width: "7%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "7%" }} />
          </colgroup>
          <thead className="bg-slate-50">
            <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-3 py-3 text-center">S.No.</th>
              <th className="px-3 py-3 text-left">Particular</th>
              <th className="px-3 py-3 text-right">Based On</th>
              <th className="px-3 py-3 text-right">Ex. Rate</th>
              <th className="px-3 py-3 text-right">Qty.</th>
              <th className="px-3 py-3 text-right">GST %</th>
              <th className="px-3 py-3 text-right">Taxable Amount (INR)</th>
              <th className="px-3 py-3 text-right">GST Amount (INR)</th>
              <th className="px-1 py-3 text-center">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {charges.map((charge, index) => (
              <ChargeRow
                key={charge.id}
                charge={charge}
                currencies={currencies}
                onChange={(updated) => updateAt(index, updated)}
                onRemove={() => removeAt(index)}
              />
            ))}
            {charges.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  No charges yet. Add a row to start calculating your quotation.
                </td>
              </tr>
            )}
          </tbody>
          <tfoot className="border-t border-slate-200 bg-slate-50">
            <tr className="text-sm font-semibold text-slate-800">
              <td
                colSpan={6}
                className="px-4 py-3 text-right"
              >
                GST AS PER LAW: TOTAL
              </td>
              <td className="whitespace-nowrap px-1 py-3 text-right">
                {formatINR(
                  charges.reduce((total, charge) => total + charge.taxableAmount, 0),
                )}
              </td>
              <td className="whitespace-nowrap px-1 py-3 text-right">
                {formatINR(
                  charges.reduce((total, charge) => total + charge.gstAmount, 0),
                )}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
      <div className="space-y-3 p-3 md:hidden">
        {charges.map((charge, index) => (
          <section
            key={charge.id}
            className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Charge {index + 1}
              </span>
              <button
                type="button"
                onClick={() => removeAt(index)}
                className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-red-600 hover:bg-red-50"
                aria-label={`Remove charge ${index + 1}`}
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
            <label className="block text-xs font-medium text-slate-600">
              Particular
              <input
                list="charge-suggestions"
                value={charge.particular}
                onChange={(event) =>
                  updateAt(index, { ...charge, particular: event.target.value })
                }
                className={`${inputClass} mt-1.5`}
                placeholder="Charge description"
              />
            </label>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="text-xs font-medium text-slate-600">
                Based On
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={charge.basedOn}
                  onChange={(event) =>
                    updateAt(index, {
                      ...charge,
                      basedOn: numberValue(event.target.value),
                    })
                  }
                  className={`${inputClass} mt-1.5`}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Currency
                <select
                  value={charge.currency}
                  onChange={(event) => {
                    const currency = currencies.find(
                      (item) => item.code === event.target.value,
                    );
                    updateAt(index, {
                      ...charge,
                      currency: event.target.value,
                      exchangeRate: currency?.exchangeRate ?? charge.exchangeRate,
                    });
                  }}
                  className={`${inputClass} mt-1.5`}
                >
                  {currencies.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-medium text-slate-600">
                Exchange Rate
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={charge.exchangeRate}
                  onChange={(event) =>
                    updateAt(index, {
                      ...charge,
                      exchangeRate: numberValue(event.target.value),
                    })
                  }
                  className={`${inputClass} mt-1.5`}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Quantity
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={charge.quantity}
                  onChange={(event) =>
                    updateAt(index, {
                      ...charge,
                      quantity: numberValue(event.target.value),
                    })
                  }
                  className={`${inputClass} mt-1.5`}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                GST %
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  list="gst-rates"
                  value={charge.gstPercentage}
                  onChange={(event) =>
                    updateAt(index, {
                      ...charge,
                      gstPercentage: Math.min(
                        100,
                        numberValue(event.target.value),
                      ),
                    })
                  }
                  className={`${inputClass} mt-1.5`}
                />
              </label>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-slate-600">
              <div>
                <span className="block">Taxable (INR)</span>
                <span className="mt-1 block font-semibold text-slate-900">
                  {formatINR(charge.taxableAmount)}
                </span>
              </div>
              <div>
                <span className="block">GST (INR)</span>
                <span className="mt-1 block font-semibold text-slate-900">
                  {formatINR(charge.gstAmount)}
                </span>
              </div>
            </div>
          </section>
        ))}
        {charges.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">
            No charges yet. Add a row to start calculating.
          </p>
        )}
      </div>
      <datalist id="charge-suggestions">
        {suggestions.map((suggestion) => (
          <option value={suggestion} key={suggestion} />
        ))}
      </datalist>
      <datalist id="gst-rates">
        {gstRates.map((rate) => (
          <option value={rate} key={rate} />
        ))}
      </datalist>
      <div className="flex items-center justify-between gap-4 border-t border-slate-200 bg-amber-100 px-4 py-3">
        <span className="text-sm font-semibold text-slate-800">
          Grand total (INR)
        </span>
        <span className="text-lg font-bold text-slate-950">
          {formatINR(
            charges.reduce(
              (total, charge) => total + charge.taxableAmount + charge.gstAmount,
              0,
            ),
          )}
        </span>
      </div>
    </section>
  );
}
