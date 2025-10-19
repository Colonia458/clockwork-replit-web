import { useEffect, useState } from "react";
import { ClockworkStore } from "@/lib/types";
import { getStore, subscribe } from "@/lib/store";

export function useStoreSelector<T>(selector: (s: ClockworkStore) => T): T {
  const [state, setState] = useState<T>(() => selector(getStore()));

  useEffect(() => {
    const unsub = subscribe(() => {
      setState(selector(getStore()));
    });
    return unsub;
  }, [selector]);

  return state;
}
