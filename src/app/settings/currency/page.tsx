"use client";

import { useEffect, useState } from "react";
import { ArrowLeftRight, Save } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  getAppSettings,
  getCurrencySettings,
  saveAppSettings,
  saveCurrencySettings,
} from "@/lib/storage/local-storage";
import type { AppSettings, CurrencySettings } from "@/types/company";

const fieldClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-right text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function CurrencySettingsPage() {
  const [settings, setSettings] = useState<CurrencySettings | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setSettings(getCurrencySettings());
        setAppSettings(getAppSettings());
        setError(null);
      } catch (caught) {
        setError(
          caught instanceof Error
            ? caught.message
            : "Currency settings could not be loaded.",
        );
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const save = () => {
    if (!settings || !appSettings) return;
    if (
      settings.currencies.some(
        (currency) =>
          !Number.isFinite(currency.exchangeRate) ||
          currency.exchangeRate <= 0,
      )
    ) {
      toast.error("Every exchange rate must be a positive number.");
      return;
    }
    try {
      const updatedSettings = {
        ...settings,
        currencies: settings.currencies.map((currency) =>
          currency.code === "INR"
            ? { ...currency, exchangeRate: 1 }
            : currency,
        ),
      };
      saveCurrencySettings(updatedSettings);
      saveAppSettings({
        ...appSettings,
        defaultCurrency: updatedSettings.defaultCurrency,
      });
      setSettings(updatedSettings);
      toast.success("Currency settings saved.");
    } catch (caught) {
      toast.error(
        caught instanceof Error
          ? caught.message
          : "Currency settings could not be saved.",
      );
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Quotation defaults"
        title="Currency settings"
        description="Maintain the default display currency and conversion rates used to initialize new charge rows."
        actions={
          <button
            type="button"
            onClick={save}
            disabled={!settings || !appSettings}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#153b62] px-4 text-sm font-semibold text-white hover:bg-[#0f2d4d] disabled:opacity-50"
          >
            <Save size={16} />
            Save rates
          </button>
        }
      />

      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-start gap-3 border-b border-slate-200 p-5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <ArrowLeftRight size={18} />
          </span>
          <div>
            <h2 className="font-semibold text-slate-900">
              Supported currencies
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Rates express INR per one unit of foreign currency. They are
              manually maintained reference values; no live exchange service is
              connected. Existing quotations keep their saved charge rates.
            </p>
          </div>
        </div>
        {!settings || !appSettings ? (
          <p className="p-6 text-sm text-slate-500">Loading currency settings…</p>
        ) : (
          <>
            <div className="grid gap-4 border-b border-slate-100 p-5 sm:grid-cols-2">
              <label className="text-xs font-medium text-slate-600">
                Default currency for new charges
                <select
                  value={settings.defaultCurrency}
                  onChange={(event) =>
                    setSettings({
                      ...settings,
                      defaultCurrency: event.target.value,
                    })
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  {settings.currencies.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} · {currency.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Currency</th>
                    <th className="px-4 py-3">Symbol</th>
                    <th className="px-4 py-3 text-right">
                      INR conversion rate
                    </th>
                    <th className="px-5 py-3 text-right">Default</th>
                  </tr>
                </thead>
                <tbody>
                  {settings.currencies.map((currency, index) => (
                    <tr
                      key={currency.code}
                      className="border-t border-slate-100 text-sm"
                    >
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-slate-800">
                          {currency.code}
                        </span>
                        <span className="ml-2 text-slate-500">
                          {currency.name}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {currency.symbol}
                      </td>
                      <td className="px-4 py-3.5">
                        <input
                          type="number"
                          min="0.000001"
                          step="any"
                          value={currency.exchangeRate}
                          disabled={currency.code === "INR"}
                          onChange={(event) => {
                            const value = Number(event.target.value);
                            setSettings({
                              ...settings,
                              currencies: settings.currencies.map(
                                (item, itemIndex) =>
                                  itemIndex === index
                                    ? { ...item, exchangeRate: value }
                                    : item,
                              ),
                            });
                          }}
                          className={`${fieldClass} max-w-48 ml-auto disabled:bg-slate-50 disabled:text-slate-400`}
                          aria-label={`${currency.code} exchange rate to INR`}
                        />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {settings.defaultCurrency === currency.code && (
                          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                            Default
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-200 p-5 text-xs leading-5 text-slate-500">
              Each charge stores its own exchange rate and currency. Updating
              this page affects new charge rows only and does not change saved
              quotations.
            </div>
          </>
        )}
      </section>
    </div>
  );
}
