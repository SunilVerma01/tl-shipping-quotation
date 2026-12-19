"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Download, FileUp, Save, Settings2, Ship, Wallet } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  exportApplicationBackup,
  getAppSettings,
  getChargeSuggestions,
  getCurrencySettings,
  getTermsTemplates,
  restoreApplicationBackup,
  saveAppSettings,
  saveChargeSuggestions,
  saveCurrencySettings,
  saveTermsTemplates,
  validateApplicationBackup,
  type ApplicationBackup,
} from "@/lib/storage/local-storage";
import type { AppSettings } from "@/types/company";

const fieldClass =
  "mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [suggestions, setSuggestions] = useState("");
  const [terms, setTerms] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendingBackup, setPendingBackup] = useState<ApplicationBackup | null>(
    null,
  );
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setSettings(getAppSettings());
        setSuggestions(getChargeSuggestions().join("\n"));
        setTerms(getTermsTemplates().join("\n\n"));
        setError(null);
      } catch (caught) {
        setError(
          caught instanceof Error
            ? caught.message
            : "Application settings could not be loaded.",
        );
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSave = () => {
    if (!settings) return;
    if (
      !Number.isFinite(settings.pdfLogoSize) ||
      settings.pdfLogoSize < 12 ||
      settings.pdfLogoSize > 30
    ) {
      toast.error("Logo width must be between 12 and 30 mm.");
      return;
    }
    if (
      !settings.quotationPrefix.trim() ||
      !Number.isInteger(settings.defaultValidityDays) ||
      settings.defaultValidityDays < 1 ||
      settings.defaultGstRates.length === 0
    ) {
      toast.error(
        "Enter a quotation prefix, validity period and at least one GST rate.",
      );
      return;
    }
    try {
      const gstRates = settings.defaultGstRates;
      if (gstRates.some((rate) => rate < 0 || rate > 100)) {
        toast.error("GST percentages must be between 0 and 100.");
        return;
      }
      const currencySettings = getCurrencySettings();
      saveCurrencySettings({
        ...currencySettings,
        defaultCurrency: settings.defaultCurrency,
      });
      saveAppSettings(settings);
      saveChargeSuggestions(
        suggestions
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      );
      saveTermsTemplates(
        terms
          .split(/\n\s*\n/)
          .map((item) => item.trim())
          .filter(Boolean),
      );
      toast.success("Quotation preferences saved in this browser.");
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Settings could not be saved.",
      );
    }
  };

  const handleSavePdfLayout = () => {
    if (!settings) return;
    if (
      !Number.isFinite(settings.pdfLogoSize) ||
      settings.pdfLogoSize < 12 ||
      settings.pdfLogoSize > 30
    ) {
      toast.error("Logo width must be between 12 and 30 mm.");
      return;
    }
    try {
      saveAppSettings(settings);
      toast.success("PDF layout settings saved in this browser.");
    } catch (caught) {
      toast.error(
        caught instanceof Error
          ? caught.message
          : "PDF layout settings could not be saved.",
      );
    }
  };

  const exportBackup = () => {
    try {
      const backup = exportApplicationBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `shipping-quotation-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("Backup downloaded.");
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Backup could not be exported.",
      );
    }
  };

  const inspectBackup = async (file?: File) => {
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      setPendingBackup(validateApplicationBackup(parsed));
    } catch (caught) {
      toast.error(
        caught instanceof Error
          ? caught.message
          : "The selected file is not a valid quotation backup.",
      );
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const restore = () => {
    if (!pendingBackup) return;
    try {
      restoreApplicationBackup(pendingBackup);
      setPendingBackup(null);
      setSettings(getAppSettings());
      setSuggestions(getChargeSuggestions().join("\n"));
      setTerms(getTermsTemplates().join("\n\n"));
      toast.success("Backup restored successfully.");
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Backup could not be restored.",
      );
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Workspace preferences"
        title="Settings & data"
        description="Configure quotation numbering, defaults, reusable text and browser backups."
      />

      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
              <Settings2 size={18} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">
                Quotation defaults
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Defaults are used when starting a new quotation.
              </p>
            </div>
          </div>
          {settings && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-medium text-slate-600">
                Quotation prefix
                <input
                  value={settings.quotationPrefix}
                  onChange={(event) =>
                    setSettings({
                      ...settings,
                      quotationPrefix: event.target.value,
                    })
                  }
                  className={fieldClass}
                  placeholder="TL/QUO"
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Default validity (days)
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={settings.defaultValidityDays}
                  onChange={(event) =>
                    setSettings({
                      ...settings,
                      defaultValidityDays: Number(event.target.value),
                    })
                  }
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-medium text-slate-600">
                Default currency
                <select
                  value={settings.defaultCurrency}
                  onChange={(event) =>
                    setSettings({
                      ...settings,
                      defaultCurrency: event.target.value,
                    })
                  }
                  className={fieldClass}
                >
                  {["INR", "USD", "EUR", "GBP", "AED", "CNY", "SGD", "JPY"].map(
                    (code) => (
                      <option key={code}>{code}</option>
                    ),
                  )}
                </select>
              </label>
              <label className="text-xs font-medium text-slate-600">
                Default GST rates (%)
                <input
                  value={settings.defaultGstRates.join(", ")}
                  onChange={(event) =>
                    setSettings({
                      ...settings,
                      defaultGstRates: event.target.value
                        .split(",")
                        .map((value) => Number(value.trim()))
                        .filter(Number.isFinite),
                    })
                  }
                  className={fieldClass}
                  placeholder="0, 5, 12, 18, 28"
                />
              </label>
            </div>
          )}
          <div className="mt-4">
            <Link
              href="/settings/currency"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#153b62] hover:underline"
            >
              <Wallet size={15} />
              Configure currencies and exchange rates
            </Link>
          </div>
          {settings && (
            <div className="mt-5 border-t border-slate-100 pt-5">
              <h3 className="text-sm font-semibold text-slate-900">
                PDF layout
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Affects newly generated quotation PDFs.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-medium text-slate-600">
                  Logo width (mm)
                  <input
                    type="number"
                    min="12"
                    max="30"
                    step="1"
                    value={settings.pdfLogoSize}
                    onChange={(event) =>
                      setSettings({
                        ...settings,
                        pdfLogoSize: Number(event.target.value),
                      })
                    }
                    className={fieldClass}
                  />
                </label>
                <label className="text-xs font-medium text-slate-600">
                  Header spacing (mm)
                  <input
                    type="number"
                    min="30"
                    max="42"
                    step="1"
                    value={settings.pdfHeaderSpacing}
                    onChange={(event) =>
                      setSettings({
                        ...settings,
                        pdfHeaderSpacing: Number(event.target.value),
                      })
                    }
                    className={fieldClass}
                  />
                </label>
                <label className="text-xs font-medium text-slate-600">
                  Table font size
                  <input
                    type="number"
                    min="6"
                    max="10"
                    step="0.5"
                    value={settings.pdfFontSize}
                    onChange={(event) =>
                      setSettings({
                        ...settings,
                        pdfFontSize: Number(event.target.value),
                      })
                    }
                    className={fieldClass}
                  />
                </label>
                <label className="text-xs font-medium text-slate-600">
                  Grand total highlight
                  <input
                    type="color"
                    value={settings.pdfHighlightColor}
                    onChange={(event) =>
                      setSettings({
                        ...settings,
                        pdfHighlightColor: event.target.value,
                      })
                    }
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white p-1"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={handleSavePdfLayout}
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#153b62] px-3.5 text-sm font-semibold text-white hover:bg-[#0f2d4d]"
              >
                <Save size={15} />
                Save PDF layout
              </button>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-orange-50 text-orange-700">
              <Ship size={18} />
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">
                Reusable quotation text
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Suggestions and terms are available in new quotation drafts.
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-medium text-slate-600">
              Charge suggestions (one per line)
              <textarea
                value={suggestions}
                onChange={(event) => setSuggestions(event.target.value)}
                className="mt-1.5 min-h-44 w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label className="text-xs font-medium text-slate-600">
              Terms templates (separate with a blank line)
              <textarea
                value={terms}
                onChange={(event) => {
                  setTerms(event.target.value);
                  if (settings) {
                    setSettings({
                      ...settings,
                      termsTemplate: event.target.value
                        .split(/\n\s*\n/)[0]
                        .trim(),
                    });
                  }
                }}
                className="mt-1.5 min-h-44 w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#153b62] px-3.5 text-sm font-semibold text-white hover:bg-[#0f2d4d]"
          >
            <Save size={15} />
            Save preferences
          </button>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Company profile</h2>
          <p className="mt-1 text-sm text-slate-500">
            Company branding, header and footer details used in quotation PDFs.
          </p>
          <Link
            href="/settings/company"
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Ship size={15} />
            Manage company profile
          </Link>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Backup & restore</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Export quotations and settings to a JSON file. Restore replaces
            existing local data after confirmation. Keep backups private and
            store them somewhere safe.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportBackup}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#153b62] px-3.5 text-sm font-semibold text-white hover:bg-[#0f2d4d]"
            >
              <Download size={15} />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileUp size={15} />
              Import backup
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(event) => void inspectBackup(event.target.files?.[0])}
            />
          </div>
        </section>
      </div>

      <p className="mt-6 text-xs leading-5 text-slate-500">
        This app stores data only in your current browser. Clearing browser
        storage or switching devices will remove access unless you restore a
        backup.
      </p>

      <ConfirmDialog
        open={Boolean(pendingBackup)}
        title="Restore this backup?"
        description={`This backup contains ${pendingBackup?.quotations.length ?? 0} quotations and will replace all current quotation data and settings in this browser.`}
        confirmLabel="Restore backup"
        onCancel={() => setPendingBackup(null)}
        onConfirm={restore}
      />
    </div>
  );
}
