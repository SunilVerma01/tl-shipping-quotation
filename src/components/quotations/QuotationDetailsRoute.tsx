"use client";

import { useParams } from "next/navigation";
import { QuotationDetails } from "@/components/quotations/QuotationDetails";

export function QuotationDetailsRoute() {
  const { id } = useParams<{ id: string }>();
  return <QuotationDetails id={id} />;
}
