import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

export interface CartItem {
  id: string;
  jina: string;
  bei: number;
  picha: string;
  idadi: number;
  stock: number;
}

interface CartCtx {
  items: CartItem[];
  jumla: number;
  count: number;
  add: (i: Omit<CartItem, "idadi">, qty?: number) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
}

const Ctx = createContext<CartCtx | undefined>(undefined);
const KEY = "elshadai_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setItems(JSON.parse(raw)); } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items]);

  const add: CartCtx["add"] = (i, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((x) => x.id === i.id);
      if (existing) {
        const newQty = Math.min(existing.idadi + qty, i.stock || 999);
        return prev.map((x) => (x.id === i.id ? { ...x, idadi: newQty } : x));
      }
      return [...prev, { ...i, idadi: Math.min(qty, i.stock || 999) }];
    });
    toast.success(`${i.jina} imeongezwa kwenye cart`);
  };
  const remove = (id: string) => setItems((p) => p.filter((x) => x.id !== id));
  const setQty = (id: string, qty: number) =>
    setItems((p) => p.map((x) => (x.id === id ? { ...x, idadi: Math.max(1, Math.min(qty, x.stock || 999)) } : x)));
  const clear = () => setItems([]);

  const value = useMemo<CartCtx>(() => ({
    items,
    jumla: items.reduce((s, i) => s + i.bei * i.idadi, 0),
    count: items.reduce((s, i) => s + i.idadi, 0),
    add, remove, setQty, clear,
  }), [items]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart lazima itumike ndani ya CartProvider");
  return v;
}
