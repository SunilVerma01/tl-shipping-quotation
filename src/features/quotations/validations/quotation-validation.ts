import type { Quotation } from "@/types/quotation";

export function getMissingRequiredQuotationFields(
  quotation: Quotation,
): string[] {
  const missing: string[] = [];
  const { shipment } = quotation;

  if (!quotation.shipper.trim()) missing.push("Shipper");

  if (quotation.shipmentType === "FCL" || quotation.shipmentType === "HAZ") {
    if (
      shipment.containers.length === 0 ||
      shipment.containers.some(
        (container) =>
          !container.type.trim() ||
          !Number.isInteger(container.quantity) ||
          container.quantity < 1,
      )
    ) {
      missing.push("Container type and quantity");
    }
  }

  if (
    shipment.grossWeight === undefined ||
    !Number.isFinite(shipment.grossWeight) ||
    shipment.grossWeight <= 0
  ) {
    missing.push("Weight");
  }

  if (quotation.shipmentType !== "AIR") {
    if (!shipment.shippingLine.trim()) missing.push("Shipping line");
    if (!shipment.vesselDate.trim()) missing.push("Vessel date");
    if (!shipment.por.trim()) missing.push("POR");
    if (!shipment.pol.trim()) missing.push("POL");
    if (!shipment.pod.trim()) missing.push("POD");
  }

  return missing;
}
