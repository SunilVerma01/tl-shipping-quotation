import { z } from "zod";
import {
  DEFAULT_APP_SETTINGS,
  DEFAULT_CHARGE_SUGGESTIONS,
  DEFAULT_COMPANY_SETTINGS,
} from "@/constants/quotation";
import { DEFAULT_CURRENCY_SETTINGS } from "@/constants/currencies";
import { recalculateQuotation } from "@/lib/calculations/quotation-calculator";
import {
  appSettingsSchema,
  companySettingsSchema,
  currencySettingsSchema,
  type AppSettings,
  type CompanySettings,
  type CurrencySettings,
} from "@/types/company";
import { quotationSchema, type Quotation } from "@/types/quotation";

export const STORAGE_KEYS = {
  quotations: "shipping_quotations",
  company: "shipping_company_settings",
  currency: "shipping_currency_settings",
  suggestions: "shipping_charge_suggestions",
  terms: "shipping_terms_templates",
  app: "shipping_app_settings",
  draft: "shipping_active_draft",
} as const;

export const STORAGE_UPDATED_EVENT = "shipping-storage-updated";

export interface ApplicationBackup {
  version: 1;
  exportedAt: string;
  quotations: Quotation[];
  companySettings: CompanySettings;
  currencySettings: CurrencySettings;
  appSettings: AppSettings;
  chargeSuggestions: string[];
  termsTemplates: string[];
}

const backupSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string(),
  quotations: z.array(quotationSchema),
  companySettings: companySettingsSchema,
  currencySettings: currencySettingsSchema,
  appSettings: appSettingsSchema,
  chargeSuggestions: z.array(z.string()),
  termsTemplates: z.array(z.string()),
});

export class LocalStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LocalStorageError";
  }
}

function getStorage(): Storage {
  if (typeof window === "undefined") {
    throw new LocalStorageError("Browser storage is not available.");
  }

  try {
    return window.localStorage;
  } catch {
    throw new LocalStorageError(
      "Browser storage is blocked. Enable local storage and try again.",
    );
  }
}

function readValue<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
  const storage = getStorage();
  let raw: string | null;
  try {
    raw = storage.getItem(key);
  } catch {
    throw new LocalStorageError("Could not read saved data from this browser.");
  }

  if (raw === null) return fallback;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new LocalStorageError(
      `Saved data for "${key}" is corrupted. Restore a backup or clear this data.`,
    );
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new LocalStorageError(
      `Saved data for "${key}" is invalid. Export or clear it before continuing.`,
    );
  }
  return result.data;
}

function writeValue<T>(key: string, value: T, schema: z.ZodType<T>): void {
  const validated = schema.safeParse(value);
  if (!validated.success) {
    throw new LocalStorageError("The data could not be saved because it is invalid.");
  }

  try {
    getStorage().setItem(key, JSON.stringify(validated.data));
    window.dispatchEvent(new Event(STORAGE_UPDATED_EVENT));
  } catch (error) {
    if (error instanceof LocalStorageError) throw error;
    throw new LocalStorageError(
      "Could not save data. Browser storage may be full; remove large images or export a backup.",
    );
  }
}

const quotationArraySchema = z.array(quotationSchema);
const stringArraySchema = z.array(z.string());

function normalizeQuotation(quotation: Quotation): Quotation {
  const updated = recalculateQuotation({
    ...quotation,
    charges: quotation.charges.map((charge, index) => ({
      ...charge,
      serialNumber: index + 1,
    })),
  });
  return quotationSchema.parse(updated);
}

export function getAllQuotations(): Quotation[] {
  return readValue(STORAGE_KEYS.quotations, quotationArraySchema, [])
    .map(normalizeQuotation)
    .sort((first, second) => second.updatedAt.localeCompare(first.updatedAt));
}

export function getQuotationById(id: string): Quotation | undefined {
  return getAllQuotations().find((quotation) => quotation.id === id);
}

export function saveQuotation(quotation: Quotation): void {
  const quotations = getAllQuotations();
  const index = quotations.findIndex((item) => item.id === quotation.id);
  const validated = quotationSchema.safeParse(quotation);
  if (!validated.success) {
    throw new LocalStorageError("Quotation data is invalid and was not saved.");
  }
  const normalized = normalizeQuotation(validated.data);
  const duplicateNumber = quotations.find(
    (item) =>
      item.quotationNumber === normalized.quotationNumber &&
      item.id !== normalized.id,
  );
  if (duplicateNumber) {
    throw new LocalStorageError(
      `Quotation number ${normalized.quotationNumber} is already in use.`,
    );
  }

  const updated =
    index === -1
      ? [normalized, ...quotations]
      : quotations.map((item, itemIndex) =>
          itemIndex === index ? normalized : item,
        );
  writeValue(STORAGE_KEYS.quotations, updated, quotationArraySchema);
}

export function deleteQuotation(id: string): void {
  writeValue(
    STORAGE_KEYS.quotations,
    getAllQuotations().filter((quotation) => quotation.id !== id),
    quotationArraySchema,
  );
}

export function saveCompanySettings(settings: CompanySettings): void {
  writeValue(STORAGE_KEYS.company, settings, companySettingsSchema);
}

export function getCompanySettings(): CompanySettings {
  return readValue(
    STORAGE_KEYS.company,
    companySettingsSchema,
    DEFAULT_COMPANY_SETTINGS,
  );
}

export function saveCurrencySettings(settings: CurrencySettings): void {
  writeValue(STORAGE_KEYS.currency, settings, currencySettingsSchema);
}

export function getCurrencySettings(): CurrencySettings {
  return readValue(
    STORAGE_KEYS.currency,
    currencySettingsSchema,
    DEFAULT_CURRENCY_SETTINGS,
  );
}

export function saveAppSettings(settings: AppSettings): void {
  writeValue(STORAGE_KEYS.app, settings, appSettingsSchema);
}

export function getAppSettings(): AppSettings {
  return readValue(STORAGE_KEYS.app, appSettingsSchema, DEFAULT_APP_SETTINGS);
}

export function getChargeSuggestions(): string[] {
  return readValue(
    STORAGE_KEYS.suggestions,
    stringArraySchema,
    DEFAULT_CHARGE_SUGGESTIONS,
  );
}

export function saveChargeSuggestions(suggestions: string[]): void {
  writeValue(STORAGE_KEYS.suggestions, suggestions, stringArraySchema);
}

export function getTermsTemplates(): string[] {
  return readValue(
    STORAGE_KEYS.terms,
    stringArraySchema,
    [DEFAULT_APP_SETTINGS.termsTemplate],
  );
}

export function saveTermsTemplates(templates: string[]): void {
  writeValue(STORAGE_KEYS.terms, templates, stringArraySchema);
}

export function getActiveDraftId(): string | null {
  try {
    return getStorage().getItem(STORAGE_KEYS.draft);
  } catch {
    throw new LocalStorageError("Could not read the current draft.");
  }
}

export function setActiveDraftId(id: string | null): void {
  try {
    const storage = getStorage();
    if (id) storage.setItem(STORAGE_KEYS.draft, id);
    else storage.removeItem(STORAGE_KEYS.draft);
  } catch {
    throw new LocalStorageError("Could not update the current draft.");
  }
}

export function exportApplicationBackup(): ApplicationBackup {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    quotations: getAllQuotations(),
    companySettings: getCompanySettings(),
    currencySettings: getCurrencySettings(),
    appSettings: getAppSettings(),
    chargeSuggestions: getChargeSuggestions(),
    termsTemplates: getTermsTemplates(),
  };
}

export function validateApplicationBackup(value: unknown): ApplicationBackup {
  const result = backupSchema.safeParse(value);
  if (!result.success) {
    throw new LocalStorageError(
      "This backup file is invalid or from an unsupported version.",
    );
  }
  const ids = new Set(result.data.quotations.map((quotation) => quotation.id));
  const numbers = new Set(
    result.data.quotations.map((quotation) => quotation.quotationNumber),
  );
  if (
    ids.size !== result.data.quotations.length ||
    numbers.size !== result.data.quotations.length
  ) {
    throw new LocalStorageError(
      "The backup contains duplicate quotation IDs or quotation numbers.",
    );
  }
  return {
    ...result.data,
    quotations: result.data.quotations.map(normalizeQuotation),
  };
}

export function restoreApplicationBackup(backup: ApplicationBackup): void {
  const validated = validateApplicationBackup(backup);
  const storage = getStorage();
  const entries: Array<[string, unknown]> = [
    [STORAGE_KEYS.quotations, validated.quotations],
    [STORAGE_KEYS.company, validated.companySettings],
    [STORAGE_KEYS.currency, validated.currencySettings],
    [STORAGE_KEYS.app, validated.appSettings],
    [STORAGE_KEYS.suggestions, validated.chargeSuggestions],
    [STORAGE_KEYS.terms, validated.termsTemplates],
  ];
  const previous = entries.map(([key]) => [key, storage.getItem(key)] as const);

  try {
    for (const [key, value] of entries) {
      storage.setItem(key, JSON.stringify(value));
    }
    window.dispatchEvent(new Event(STORAGE_UPDATED_EVENT));
  } catch {
    for (const [key, value] of previous) {
      try {
        if (value === null) storage.removeItem(key);
        else storage.setItem(key, value);
      } catch {
        throw new LocalStorageError(
          "Restore failed and the previous browser data could not be fully recovered. Check storage before continuing.",
        );
      }
    }
    throw new LocalStorageError(
      "Restore failed. Existing browser data was kept unchanged.",
    );
  }
}
