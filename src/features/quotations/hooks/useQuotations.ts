"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getAllQuotations,
  STORAGE_UPDATED_EVENT,
} from "@/lib/storage/local-storage";
import type { Quotation } from "@/types/quotation";

export function useQuotations() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    try {
      setQuotations(getAllQuotations());
      setError(null);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not load quotations from this browser.",
      );
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(refresh, 0);
    window.addEventListener(STORAGE_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(STORAGE_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);

  return { quotations, ready, error, refresh };
}
