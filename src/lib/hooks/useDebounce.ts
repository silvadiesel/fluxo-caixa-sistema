import { useEffect, useState } from "react";

/** Devolve o valor atrasado e um setter para aplicar um valor na hora, sem esperar o atraso. */
export function useDebounce<T>(value: T, delay = 350) {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return [debounced, setDebounced] as const;
}
