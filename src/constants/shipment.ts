import type { ShipmentInformation, ShipmentType } from "@/types/quotation";

export const SHIPMENT_TYPE_LABELS: Record<ShipmentType, string> = {
  FCL: "Full Container Load",
  LCL: "Less than Container Load",
  AIR: "Air Freight",
  HAZ: "Hazardous Cargo",
};

export const DEFAULT_SHIPMENT_INFORMATION: ShipmentInformation = {
  containers: [],
  weightUnit: "KGS",
  routing: "",
  shippingLine: "",
  vessel: "",
  vesselDate: "",
  por: "",
  pol: "",
  pod: "",
  packageType: "",
  airportDeparture: "",
  airportDestination: "",
  airline: "",
  cargoDescription: "",
  hazDetails: {
    unNumber: "",
    imoClass: "",
    packingGroup: "",
    msdsAvailable: false,
    specialHandling: "",
  },
};
