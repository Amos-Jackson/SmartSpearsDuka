import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DbCategory { id: string; jina: string; slug: string }
export interface DbProduct {
  id: string;
  jina: string;
  maelezo: string | null;
  category_id: string | null;
  bei_mteja: number;
  bei_muuzaji: number;
  stock: number;
  picha_url: string | null;
  is_active: boolean;
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async (): Promise<DbCategory[]> => {
      const { data, error } = await supabase.from("categories").select("id,jina,slug").order("jina");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async (): Promise<DbProduct[]> => {
      const { data, error } = await supabase
        .from("products")
        .select("id,jina,maelezo,category_id,bei_mteja,bei_muuzaji,stock,picha_url,is_active")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as DbProduct[];
    },
  });
}

export const formatTSh = (n: number) =>
  new Intl.NumberFormat("sw-TZ", { style: "currency", currency: "TZS", maximumFractionDigits: 0 }).format(n);
