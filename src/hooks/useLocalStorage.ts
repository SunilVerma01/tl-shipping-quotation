"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface LocalStorageState<T> {
  value: T;
  ready: boolean;
  error: string | null;
  setValue: (nextValue: T) => void;
  refresh: () => void;
}

export function useLocalStorage<T>(
  read: () => T,
  write: (value: T) => void,
  fallback: T,
): LocalStorageState<T> {
  const [value, setValueState] = useState<T>(fallback);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const skipFirstWrite = useRef(true);

  const refresh = useCallback(() => {
    try {
      setValueState(read());
      setError(null);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not read saved data.",
      );
    } finally {
      setReady(true);
    }
  }, [read]);

  useEffect(() => {
    const timer = window.setTimeout(refresh, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  useEffect(() => {
    if (!ready) return;
    if (skipFirstWrite.current) {
      skipFirstWrite.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      try {
        write(value);
        setError(null);
      } catch (caught) {
        setError(
          caught instanceof Error ? caught.message : "Could not save data.",
        );
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [ready, value, write]);

  const setValue = useCallback(
    (nextValue: T) => setValueState(nextValue),
    [],
  );

  return { value, ready, error, setValue, refresh };
}
