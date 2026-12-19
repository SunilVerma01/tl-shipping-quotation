"use client";

import { useParams } from "next/navigation";
import { QuotationForm } from "@/components/quotations/QuotationForm";

export function EditQuotationRoute() {
  const { id } = useParams<{ id: string }>();
  return <QuotationForm mode="edit" quotationId={id} />;
}
