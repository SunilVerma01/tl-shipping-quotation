import type { Charge, Quotation } from "@/types/quotation";

export function calculateCharge(charge: Charge): Charge {
  const taxableAmount =
    charge.basedOn * charge.exchangeRate * charge.quantity;
  const gstAmount = (taxableAmount * charge.gstPercentage) / 100;

  return {
    ...charge,
    taxableAmount,
    gstAmount,
  };
}

export function recalculateQuotation<T extends Pick<Quotation, "charges">>(
  quotation: T,
): T & Pick<Quotation, "totalTaxableAmount" | "totalGstAmount" | "grandTotal"> {
  const charges = quotation.charges.map(calculateCharge);
  const totalTaxableAmount = charges.reduce(
    (total, charge) => total + charge.taxableAmount,
    0,
  );
  const totalGstAmount = charges.reduce(
    (total, charge) => total + charge.gstAmount,
    0,
  );

  return {
    ...quotation,
    charges,
    totalTaxableAmount,
    totalGstAmount,
    grandTotal: totalTaxableAmount + totalGstAmount,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
