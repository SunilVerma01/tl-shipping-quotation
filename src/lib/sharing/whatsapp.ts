import type { Quotation } from "@/types/quotation";

export function createWhatsAppLink(quotation: Quotation): string {
  const total = quotation.grandTotal.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const message = [
    `Shipping quotation ${quotation.quotationNumber}`,
    `${quotation.quotationType} ${quotation.shipmentType} shipment`,
    `Total: INR ${total}`,
    `Valid until: ${quotation.validUntil}`,
    "I have downloaded the quotation PDF and will attach it here.",
  ].join("\n");
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
