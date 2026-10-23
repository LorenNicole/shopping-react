"use client";

import { useRef } from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "@/lib/store";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<AppStore | null>(null);

  if (storeRef.current == null) {
    storeRef.current = makeStore();
  }

  return (
    // One store per request, then the same instance after hydration.
    // eslint-disable-next-line react-hooks/refs
    <Provider store={storeRef.current}>{children}</Provider>
  );
}
