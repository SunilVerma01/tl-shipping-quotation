import { DEFAULT_SHIPMENT_INFORMATION } from "@/constants/shipment";
import { recalculateQuotation } from "@/lib/calculations/quotation-calculator";
import type { AppSettings, CurrencySettings } from "@/types/company";
import type { Charge, Quotation, QuotationType } from "@/types/quotation";

const DEFAULT_CHARGE_ROW_COUNT = 8;

function createId(): string {
  return globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function getToday(): string {
  const date = new Date();
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000,
  );
  return localDate.toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  const result = new Date(`${date}T12:00:00`);
  result.setDate(result.getDate() + days);
  return result.toISOString().slice(0, 10);
}

export function generateQuotationNumber(
  quotations: Quotation[],
  prefix: string,
  date: string,
): string {
  const year = date.slice(0, 4);
  const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`^${escapedPrefix}/${year}/(\\d+)$`);
  const latest = quotations.reduce((highest, quotation) => {
    const match = quotation.quotationNumber.match(pattern);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);

  return `${prefix}/${year}/${String(latest + 1).padStart(4, "0")}`;
}

export function createCharge(
  currencySettings: CurrencySettings,
  appSettings: AppSettings,
  charge: Partial<Omit<Charge, "id">> = {},
): Charge {
  const selectedCurrency =
    currencySettings.currencies.find(
      (item) => item.code === appSettings.defaultCurrency,
    ) ?? currencySettings.currencies[0];
  const draft: Charge = {
    serialNumber: 1,
    particular: "",
    basedOn: 0,
    exchangeRate: selectedCurrency?.exchangeRate ?? 1,
    quantity: 1,
    gstPercentage: appSettings.defaultGstRates.includes(18)
      ? 18
      : (appSettings.defaultGstRates[0] ?? 18),
    taxableAmount: 0,
    gstAmount: 0,
    currency: selectedCurrency?.code ?? "INR",
    ...charge,
    id: createId(),
  };
  return recalculateQuotation({ charges: [draft] }).charges[0];
}

export function createQuotation(
  quotationType: QuotationType,
  quotations: Quotation[],
  appSettings: AppSettings,
  currencySettings: CurrencySettings,
  source?: Quotation,
): Quotation {
  const now = new Date().toISOString();
  const quotationDate = getToday();
  const base: Quotation = source
    ? {
        ...source,
        id: createId(),
        quotationNumber: generateQuotationNumber(
          quotations,
          appSettings.quotationPrefix,
          quotationDate,
        ),
        quotationDate,
        validUntil: addDays(quotationDate, appSettings.defaultValidityDays),
        status: "DRAFT",
        createdAt: now,
        updatedAt: now,
        referenceNumber: "",
        charges: source.charges.map((charge, index) => ({
          ...charge,
          id: createId(),
          serialNumber: index + 1,
        })),
        shipment: {
          ...source.shipment,
          containers: source.shipment.containers.map((container) => ({
            ...container,
          })),
          hazDetails: { ...source.shipment.hazDetails },
        },
      }
    : {
        id: createId(),
        quotationNumber: generateQuotationNumber(
          quotations,
          appSettings.quotationPrefix,
          quotationDate,
        ),
        quotationType,
        shipmentType: "FCL",
        quotationDate,
        validUntil: addDays(quotationDate, appSettings.defaultValidityDays),
        referenceNumber: "",
        salesPerson: "",
        shipper: "",
        consignee: "",
        shipment: {
          ...DEFAULT_SHIPMENT_INFORMATION,
          containers: [],
          hazDetails: { ...DEFAULT_SHIPMENT_INFORMATION.hazDetails },
        },
        charges: Array.from({ length: DEFAULT_CHARGE_ROW_COUNT }, (_, index) =>
          createCharge(currencySettings, appSettings, {
            serialNumber: index + 1,
          }),
        ),
        totalTaxableAmount: 0,
        totalGstAmount: 0,
        grandTotal: 0,
        notes: "",
        terms: appSettings.termsTemplate,
        status: "DRAFT",
        createdAt: now,
        updatedAt: now,
      };

  return recalculateQuotation(base);
}

export function reindexCharges(charges: Charge[]): Charge[] {
  return charges.map((charge, index) => ({
    ...charge,
    serialNumber: index + 1,
  }));
}
