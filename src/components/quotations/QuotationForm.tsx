"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, Save } from "lucide-react";
import { toast } from "sonner";
import { ChargesTable } from "@/components/quotations/ChargesTable";
import { QuotationActions } from "@/components/quotations/QuotationActions";
import { QuotationInformation } from "@/components/quotations/QuotationInformation";
import { ShipmentInformation } from "@/components/quotations/ShipmentInformation";
import { PageHeader } from "@/components/shared/PageHeader";
import { createCharge, createQuotation } from "@/features/quotations/services/quotation-service";
import { recalculateQuotation } from "@/lib/calculations/quotation-calculator";
import {
  getActiveDraftId,
  getAllQuotations,
  getAppSettings,
  getChargeSuggestions,
  getCompanySettings,
  getCurrencySettings,
  getQuotationById,
  saveQuotation,
  setActiveDraftId,
} from "@/lib/storage/local-storage";
import type {
  AppSettings,
  CompanySettings,
  CurrencySettings,
} from "@/types/company";
import type {
  Charge,
  Quotation,
} from "@/types/quotation";

type SaveState = "loading" | "saving" | "saved" | "error";
type EditorMode = "create" | "edit";

export function QuotationForm({
  mode,
  quotationId,
}: {
  mode: EditorMode;
  quotationId?: string;
}) {
  const router = useRouter();
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [company, setCompany] = useState<CompanySettings | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings | null>(null);
  const [currencySettings, setCurrencySettings] =
    useState<CurrencySettings | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [saveState, setSaveState] = useState<SaveState>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const currentAppSettings = getAppSettings();
        const currentCurrencySettings = getCurrencySettings();
        const currentCompany = getCompanySettings();
        let initialQuotation: Quotation | undefined;

        if (mode === "edit" && quotationId) {
          initialQuotation = getQuotationById(quotationId);
          if (!initialQuotation) {
            setLoadError("This quotation could not be found in local storage.");
            setSaveState("error");
            return;
          }
        } else {
          const draftId = getActiveDraftId();
          const activeDraft = draftId ? getQuotationById(draftId) : undefined;
          if (activeDraft?.status === "DRAFT") initialQuotation = activeDraft;
          else {
            initialQuotation = createQuotation(
              "IMPORT",
              getAllQuotations(),
              currentAppSettings,
              currentCurrencySettings,
            );
          }
        }

        setAppSettings(currentAppSettings);
        setCurrencySettings(currentCurrencySettings);
        setCompany(currentCompany);
        setSuggestions(getChargeSuggestions());
        setQuotation(initialQuotation);
        setSaveState("saved");
        setLoadError(null);
      } catch (caught) {
        setLoadError(
          caught instanceof Error
            ? caught.message
            : "Saved quotation data could not be loaded.",
        );
        setSaveState("error");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [mode, quotationId]);

  useEffect(() => {
    if (!quotation || !appSettings || loadError) return;
    const savingIndicator = window.setTimeout(
      () => setSaveState("saving"),
      0,
    );
    const timer = window.setTimeout(() => {
      try {
        const saved = {
          ...quotation,
          updatedAt: new Date().toISOString(),
        };
        saveQuotation(saved);
        if (mode === "create") setActiveDraftId(quotation.id);
        setSaveState("saved");
      } catch (caught) {
        setSaveState("error");
        toast.error(
          caught instanceof Error ? caught.message : "Draft could not be saved.",
        );
      }
    }, 650);
    return () => {
      window.clearTimeout(savingIndicator);
      window.clearTimeout(timer);
    };
  }, [quotation, appSettings, loadError, mode]);

  const updateQuotation = useCallback((updated: Quotation) => {
    setQuotation(recalculateQuotation(updated));
  }, []);

  const charges = useMemo(() => quotation?.charges ?? [], [quotation]);

  const updateCharges = (updatedCharges: Charge[]) => {
    if (!quotation) return;
    updateQuotation({ ...quotation, charges: updatedCharges });
  };

  const handleSave = () => {
    if (!quotation) return;
    if (!quotation.quotationDate || !quotation.validUntil) {
      toast.error("Add a quotation date and validity date before saving.");
      return;
    }
    if (quotation.validUntil < quotation.quotationDate) {
      toast.error("The validity date cannot be earlier than the quotation date.");
      return;
    }
    try {
      const saved = {
        ...recalculateQuotation(quotation),
        updatedAt: new Date().toISOString(),
      };
      saveQuotation(saved);
      setActiveDraftId(null);
      setSaveState("saved");
      toast.success("Quotation saved in this browser.");
    } catch (caught) {
      setSaveState("error");
      toast.error(
        caught instanceof Error ? caught.message : "Quotation could not be saved.",
      );
    }
  };

  const handleDuplicate = () => {
    if (!quotation || !appSettings || !currencySettings) return;
    try {
      const duplicate = createQuotation(
        quotation.quotationType,
        getAllQuotations(),
        appSettings,
        currencySettings,
        quotation,
      );
      saveQuotation(duplicate);
      setActiveDraftId(null);
      router.push(`/quotations/${duplicate.id}/edit`);
      toast.success("A new draft copy was created.");
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Quotation could not be duplicated.",
      );
    }
  };

  const handleNewDraft = () => {
    if (!appSettings || !currencySettings) return;
    try {
      const next = createQuotation(
        quotation?.quotationType ?? "IMPORT",
        getAllQuotations(),
        appSettings,
        currencySettings,
      );
      setActiveDraftId(null);
      setQuotation(next);
      setSaveState("saved");
      setLoadError(null);
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "A new draft could not be started.",
      );
    }
  };

  if (loadError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h1 className="font-semibold text-red-900">Quotation unavailable</h1>
        <p className="mt-2 text-sm text-red-800">{loadError}</p>
        <Link
          href="/quotations"
          className="mt-4 inline-flex text-sm font-semibold text-red-900 underline"
        >
          Return to quotations
        </Link>
      </div>
    );
  }

  if (!quotation || !company || !appSettings || !currencySettings) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
        Loading quotation…
      </div>
    );
  }

  const saveLabel =
    saveState === "saving"
      ? "Saving…"
      : saveState === "error"
        ? "Save error"
        : "Saved locally";

  return (
    <div>
      <PageHeader
        eyebrow={mode === "create" ? "New record" : "Quotation editor"}
        title={mode === "create" ? "Create quotation" : "Edit quotation"}
        description="Build a complete shipping quote. Your changes are saved automatically in this browser."
        actions={
          <Link
            href="/quotations"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={15} />
            All quotations
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2 text-sm">
          {saveState === "saved" ? (
            <Check size={16} className="text-emerald-600" />
          ) : (
            <span
              className={`size-2 rounded-full ${
                saveState === "error" ? "bg-red-500" : "animate-pulse bg-amber-500"
              }`}
            />
          )}
          <span
            className={
              saveState === "error" ? "font-medium text-red-700" : "text-slate-600"
            }
          >
            {saveLabel}
          </span>
          <span className="hidden text-slate-400 sm:inline">
            · {quotation.quotationNumber}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {mode === "edit" && (
            <button
              type="button"
              onClick={handleDuplicate}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Copy size={15} />
              Duplicate
            </button>
          )}
          {mode === "create" && (
            <button
              type="button"
              onClick={handleNewDraft}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Copy size={15} />
              Start another
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#153b62] px-3.5 text-sm font-semibold text-white hover:bg-[#0f2d4d]"
          >
            <Save size={15} />
            Save quotation
          </button>
        </div>
      </div>

      <div className="space-y-5">
        <div className="space-y-5">
          <QuotationInformation
            quotation={quotation}
            onChange={updateQuotation}
          />
          <ShipmentInformation
            quotation={quotation}
            onChange={updateQuotation}
          />
          {quotation.shipmentType !== "AIR" && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-100 px-4 py-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-amber-900">
                Vessel date
              </span>
              <span className="text-sm font-semibold text-slate-900">
                {quotation.shipment.vesselDate || "Not set"}
              </span>
            </div>
          )}
          <ChargesTable
            charges={charges}
            suggestions={suggestions}
            currencies={currencySettings.currencies}
            gstRates={appSettings.defaultGstRates}
            onChange={updateCharges}
            onAdd={() => {
              const charge = createCharge(currencySettings, appSettings, {
                serialNumber: charges.length + 1,
              });
              updateCharges([...charges, charge]);
            }}
          />
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <button
              type="button"
              onClick={() => setNotesOpen((open) => !open)}
              className="flex w-full items-center justify-between text-left"
            >
              <span>
                <span className="block font-semibold text-slate-900">
                  Notes & terms
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  Included in the quotation and PDF
                </span>
              </span>
              <span className="text-sm font-medium text-blue-700">
                {notesOpen ? "Collapse" : "Edit"}
              </span>
            </button>
            {notesOpen && (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="block text-xs font-medium text-slate-600">
                  Notes
                  <textarea
                    value={quotation.notes}
                    onChange={(event) =>
                      updateQuotation({ ...quotation, notes: event.target.value })
                    }
                    className="mt-1.5 min-h-28 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="Additional information for the customer"
                  />
                </label>
                <label className="block text-xs font-medium text-slate-600">
                  Terms and conditions
                  <textarea
                    value={quotation.terms}
                    onChange={(event) =>
                      updateQuotation({ ...quotation, terms: event.target.value })
                    }
                    className="mt-1.5 min-h-28 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="Quotation terms"
                  />
                </label>
              </div>
            )}
          </section>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <QuotationActions quotation={quotation} company={company} />
          </div>
        </div>

        <div>
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#153b62]">
              Company branding
            </p>
            <p className="mt-2 text-sm leading-5 text-slate-600">
              {company.companyName} details and logo are applied to the PDF.
            </p>
            <Link
              href="/settings/company"
              className="mt-3 inline-flex text-xs font-semibold text-[#153b62] hover:underline"
            >
              Manage company profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
