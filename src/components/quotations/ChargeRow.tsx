"use client";

import type { Charge } from "@/types/quotation";
import type { CurrencyOption } from "@/types/company";
import { Trash2 } from "lucide-react";

interface ChargeRowProps {
  charge: Charge;
  currencies: CurrencyOption[];
  onChange: (charge: Charge) => void;
  onRemove: () => void;
}

function numberValue(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

const inputClass =
  "h-9 w-full min-w-0 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export function ChargeRow({
  charge,
  currencies,
  onChange,
  onRemove,
}: ChargeRowProps) {
  const update = (patch: Partial<Charge>) => onChange({ ...charge, ...patch });

  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="px-2 py-2 text-center text-xs font-medium text-slate-500">
        {charge.serialNumber}
      </td>
      <td className="min-w-0 px-2 py-2">
        <input
          list="charge-suggestions"
          value={charge.particular}
          onChange={(event) => update({ particular: event.target.value })}
          className={`${inputClass} min-w-0 text-left`}
          placeholder="Charge description"
          aria-label={`Particular for charge ${charge.serialNumber}`}
        />
      </td>
      <td className="min-w-0 px-1 py-2">
        <div className="flex items-center gap-1">
          <input
            type="number"
            min="0"
            step="any"
            value={charge.basedOn}
            onChange={(event) =>
              update({ basedOn: numberValue(event.target.value) })
            }
            className={`${inputClass} min-w-0 flex-1 text-right`}
            aria-label={`Based on amount for charge ${charge.serialNumber}`}
          />
          <select
            value={charge.currency}
            onChange={(event) => {
              const currency = currencies.find(
                (item) => item.code === event.target.value,
              );
              update({
                currency: event.target.value,
                exchangeRate: currency?.exchangeRate ?? charge.exchangeRate,
              });
            }}
            className="h-9 w-20 shrink-0 rounded-md border border-slate-200 bg-white px-1 text-xs text-slate-700 outline-none focus:border-blue-500"
            aria-label={`Currency for charge ${charge.serialNumber}`}
          >
            {currencies.map((currency) => (
              <option key={currency.code} value={currency.code}>
                {currency.code}
              </option>
            ))}
          </select>
        </div>
      </td>
      <td className="min-w-0 px-1 py-2">
        <input
          type="number"
          min="0"
          step="any"
          value={charge.exchangeRate}
          onChange={(event) =>
            update({ exchangeRate: numberValue(event.target.value) })
          }
          className={`${inputClass} min-w-0 text-right`}
          aria-label={`Exchange rate for charge ${charge.serialNumber}`}
        />
      </td>
      <td className="min-w-0 px-1 py-2">
        <input
          type="number"
          min="0"
          step="any"
          value={charge.quantity}
          onChange={(event) =>
            update({ quantity: numberValue(event.target.value) })
          }
          className={`${inputClass} min-w-0 text-right`}
          aria-label={`Quantity for charge ${charge.serialNumber}`}
        />
      </td>
      <td className="min-w-0 px-1 py-2">
        <input
          type="number"
          min="0"
          max="100"
          step="any"
          list="gst-rates"
          value={charge.gstPercentage}
          onChange={(event) =>
            update({
              gstPercentage: Math.min(100, numberValue(event.target.value)),
            })
          }
          className={`${inputClass} min-w-0 text-right`}
          aria-label={`GST percentage for charge ${charge.serialNumber}`}
        />
      </td>
      <td className="whitespace-nowrap px-1 py-2 text-right text-xs font-medium text-slate-700">
        {charge.taxableAmount.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </td>
      <td className="whitespace-nowrap px-1 py-2 text-right text-xs font-medium text-slate-700">
        {charge.gstAmount.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </td>
      <td className="px-1 py-2 text-center">
        <button
          type="button"
          onClick={onRemove}
          className="inline-flex size-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"
          aria-label={`Remove charge ${charge.serialNumber}`}
          title={`Remove charge ${charge.serialNumber}`}
        >
          <Trash2 size={15} />
        </button>
      </td>
    </tr>
  );
}
