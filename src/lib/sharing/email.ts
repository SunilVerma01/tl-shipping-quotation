import type { Quotation } from "@/types/quotation";

export function createQuotationEmailLink(
  quotation: Quotation,
  recipient: string,
): string {
  const subject = `Shipping quotation ${quotation.quotationNumber}`;
  const body = [
    `Dear ${quotation.consignee || quotation.shipper || "Customer"},`,
    "",
    `Please find the quotation details for ${quotation.quotationNumber}.`,
    `Shipment: ${quotation.shipmentType} ${quotation.quotationType.toLowerCase()}`,
    `Total: INR ${quotation.grandTotal.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`,
    `Valid until: ${quotation.validUntil}`,
    "",
    "The quotation PDF has been downloaded. Please attach it before sending.",
  ].join("\n");

  return `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
