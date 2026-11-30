"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { bagStore, resolveLine, type ResolvedLine } from "@/lib/bag-store";
import { brand } from "@/data/site";

type BagContextValue = {
  lines: ResolvedLine[];
  /** Total number of items, counting quantities. */
  count: number;
  subtotal: number;
  /** How much more to spend for free shipping. 0 once it's unlocked. */
  toFreeShipping: number;
  add: (slug: string, variantId: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

const BagContext = createContext<BagContextValue | null>(null);

export function BagProvider({ children }: { children: ReactNode }) {
  const stored = useSyncExternalStore(
    bagStore.subscribe,
    bagStore.getSnapshot,
    bagStore.getServerSnapshot,
  );
  const [isOpen, setOpen] = useState(false);

  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  const value = useMemo<BagContextValue>(() => {
    const lines = stored
      .map(resolveLine)
      .filter((line): line is ResolvedLine => line !== null);
    const count = lines.reduce((sum, line) => sum + line.qty, 0);
    const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
    return {
      lines,
      count,
      subtotal,
      toFreeShipping: Math.max(0, brand.freeShippingOver - subtotal),
      add: bagStore.add,
      setQty: bagStore.setQty,
      remove: bagStore.remove,
      isOpen,
      open,
      close,
    };
  }, [stored, isOpen, open, close]);

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag(): BagContextValue {
  const value = useContext(BagContext);
  if (!value) throw new Error("useBag must be used inside <BagProvider>");
  return value;
}
