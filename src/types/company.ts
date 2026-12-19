import { z } from "zod";

export interface CompanySettings {
  companyName: string;
  logo: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  pinCode: string;
  mobile: string;
  email: string;
  website: string;
  headOffice: string;
  branches: string[];
  authorizedPerson: string;
  designation: string;
  signature: string;
  companyStamp: string;
  footerName: string;
}

export interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
  exchangeRate: number;
}

export interface CurrencySettings {
  defaultCurrency: string;
  currencies: CurrencyOption[];
}

export interface AppSettings {
  quotationPrefix: string;
  defaultValidityDays: number;
  defaultCurrency: string;
  defaultGstRates: number[];
  termsTemplate: string;
  pdfLogoSize: number;
  pdfHeaderSpacing: number;
  pdfFontSize: number;
  pdfHighlightColor: string;
}

export const companySettingsSchema = z.object({
  companyName: z.string(),
  logo: z.string(),
  addressLine1: z.string(),
  addressLine2: z.string(),
  city: z.string(),
  pinCode: z.string(),
  mobile: z.string(),
  email: z.string(),
  website: z.string(),
  headOffice: z.string(),
  branches: z.array(z.string()),
  authorizedPerson: z.string(),
  designation: z.string(),
  signature: z.string(),
  companyStamp: z.string(),
  footerName: z.string(),
});

export const currencySettingsSchema = z.object({
  defaultCurrency: z.string().min(1),
  currencies: z.array(
    z.object({
      code: z.string().min(1),
      name: z.string(),
      symbol: z.string(),
      exchangeRate: z.number().finite().positive(),
    }),
  ),
});

export const appSettingsSchema = z.object({
  quotationPrefix: z.string().min(1),
  defaultValidityDays: z.number().int().positive(),
  defaultCurrency: z.string().min(1),
  defaultGstRates: z.array(z.number().finite().min(0).max(100)),
  termsTemplate: z.string(),
  pdfLogoSize: z.number().min(12).max(30).default(24),
  pdfHeaderSpacing: z.number().min(30).max(42).default(30),
  pdfFontSize: z.number().min(6).max(10).default(7.5),
  pdfHighlightColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#FEF08A"),
});
