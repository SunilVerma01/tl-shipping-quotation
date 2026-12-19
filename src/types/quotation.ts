import { z } from "zod";

export const quotationTypes = ["IMPORT", "EXPORT"] as const;
export const shipmentTypes = ["FCL", "LCL", "AIR", "HAZ"] as const;
export const quotationStatuses = [
  "DRAFT",
  "SENT",
  "ACCEPTED",
  "REJECTED",
] as const;

export type QuotationType = (typeof quotationTypes)[number];
export type ShipmentType = (typeof shipmentTypes)[number];
export type QuotationStatus = (typeof quotationStatuses)[number];

export interface ContainerItem {
  type: string;
  quantity: number;
}

export interface HazDetails {
  unNumber: string;
  imoClass: string;
  packingGroup: string;
  msdsAvailable: boolean;
  specialHandling: string;
}

export interface ShipmentInformation {
  container?: string;
  containers: ContainerItem[];
  grossWeight?: number;
  weightUnit: string;
  routing: string;
  shippingLine: string;
  vessel: string;
  vesselDate: string;
  por: string;
  pol: string;
  pod: string;
  packages?: number;
  packageType: string;
  volume?: number;
  chargeableWeight?: number;
  airportDeparture: string;
  airportDestination: string;
  airline: string;
  cargoDescription: string;
  hazDetails: HazDetails;
}

export interface Charge {
  id: string;
  serialNumber: number;
  particular: string;
  basedOn: number;
  exchangeRate: number;
  quantity: number;
  gstPercentage: number;
  taxableAmount: number;
  gstAmount: number;
  currency: string;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  quotationType: QuotationType;
  shipmentType: ShipmentType;
  quotationDate: string;
  validUntil: string;
  referenceNumber: string;
  salesPerson: string;
  shipper: string;
  consignee: string;
  shipment: ShipmentInformation;
  charges: Charge[];
  totalTaxableAmount: number;
  totalGstAmount: number;
  grandTotal: number;
  notes: string;
  terms: string;
  status: QuotationStatus;
  createdAt: string;
  updatedAt: string;
}

const numericSchema = z.number().finite().nonnegative();

export const quotationSchema = z.object({
  id: z.string().min(1),
  quotationNumber: z.string().min(1),
  quotationType: z.enum(quotationTypes),
  shipmentType: z.enum(shipmentTypes),
  quotationDate: z.string().min(1),
  validUntil: z.string().min(1),
  referenceNumber: z.string(),
  salesPerson: z.string(),
  shipper: z.string(),
  consignee: z.string(),
  shipment: z.object({
    container: z.string().optional(),
    containers: z.array(
      z.object({ type: z.string(), quantity: numericSchema }),
    ),
    grossWeight: numericSchema.optional(),
    weightUnit: z.string(),
    routing: z.string(),
    shippingLine: z.string(),
    vessel: z.string(),
    vesselDate: z.string(),
    por: z.string(),
    pol: z.string(),
    pod: z.string(),
    packages: numericSchema.optional(),
    packageType: z.string(),
    volume: numericSchema.optional(),
    chargeableWeight: numericSchema.optional(),
    airportDeparture: z.string(),
    airportDestination: z.string(),
    airline: z.string(),
    cargoDescription: z.string(),
    hazDetails: z.object({
      unNumber: z.string(),
      imoClass: z.string(),
      packingGroup: z.string(),
      msdsAvailable: z.boolean(),
      specialHandling: z.string(),
    }),
  }),
  charges: z.array(
    z.object({
      id: z.string().min(1),
      serialNumber: z.number().int().positive(),
      particular: z.string(),
      basedOn: numericSchema,
      exchangeRate: numericSchema,
      quantity: numericSchema,
      gstPercentage: numericSchema.max(100),
      taxableAmount: numericSchema,
      gstAmount: numericSchema,
      currency: z.string().min(1),
    }),
  ),
  totalTaxableAmount: numericSchema,
  totalGstAmount: numericSchema,
  grandTotal: numericSchema,
  notes: z.string(),
  terms: z.string(),
  status: z.enum(quotationStatuses),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});
