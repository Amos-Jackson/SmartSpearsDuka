import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Minus, Plus, ShoppingCart, CreditCard, Shield, Truck } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatTSh } from "@/lib/products-db";
import { useCart } from "@/hooks/useCart";
import mirror from "@/assets/product-mirror.jpg";

export const Route = createFileRoute("/bidhaa/$id")({
  head: ({ params }) => ({ meta: [{ title: `Bidhaa — El-ShadaiSpearParts` }, { name: "description", content: `Maelezo ya bidhaa ${params.id}` }] }),
  component: ProductDetail,
});

function ProductDetail() {
  const { id } = Route.useParams();
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*, categories(jina, slug)").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) return <div className="flex justify-center py-24"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  if (error || !data) return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <h1 className="font-display text-2xl font-bold">Bidhaa haijapatikana</h1>
      <Link to="/bidhaa" className="mt-6 inline-flex rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground">Rudi kwa Bidhaa</Link>
    </div>
  );

  const picha = data.picha_url || mirror;
  const stock = data.stock ?? 0;
  const inStock = stock > 0;

  const item = { id: data.id, jina: data.jina, bei: Number(data.bei_mteja), picha, stock };

  return (
    <section className="mx-auto max-w-6xl px-6 py-12 md:px-8">
      <Link to="/bidhaa" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-smooth">
        <ArrowLeft className="h-4 w-4" /> Rudi kwa Bidhaa
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="overflow-hidden rounded-3xl bg-gradient-shelf p-6 shadow-shelf">
          <img src={picha} alt={data.jina} className="aspect-square w-full rounded-2xl object-cover" />
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">{(data as any).categories?.jina ?? ""}</div>
          <h1 className="mt-2 font-display text-3xl font-extrabold md:text-5xl">{data.jina}</h1>
          <div className="mt-4 flex items-baseline gap-3">
            <div className="font-display text-3xl font-bold text-gradient-brand">{formatTSh(Number(data.bei_mteja))}</div>
            <div className={`rounded-full px-3 py-1 text-xs font-semibold ${inStock ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
              {inStock ? `Stock: ${stock}` : "Imeisha"}
            </div>
          </div>
          {data.maelezo && <p className="mt-6 text-muted-foreground">{data.maelezo}</p>}

          <div className="mt-6 flex items-center gap-3">
            <span className="text-sm font-semibold">Idadi:</span>
            <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="rounded-full p-2 hover:bg-accent"><Minus className="h-3.5 w-3.5" /></button>
              <span className="w-8 text-center text-sm font-semibold">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(stock || 99, q + 1))} className="rounded-full p-2 hover:bg-accent"><Plus className="h-3.5 w-3.5" /></button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => { add(item, qty); }} disabled={!inStock}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold hover:bg-accent transition-smooth disabled:opacity-50">
              <ShoppingCart className="h-4 w-4" /> Ongeza Cart
            </button>
            <button onClick={() => { add(item, qty); navigate({ to: "/malipo" }); }} disabled={!inStock}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow disabled:opacity-50">
              <CreditCard className="h-4 w-4" /> Nunua Sasa
            </button>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-3"><Shield className="h-4 w-4 text-primary" /> Ubora wa Asili</div>
            <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-3"><Truck className="h-4 w-4 text-primary" /> Usafirishaji Haraka</div>
          </div>
        </div>
      </div>
    </section>
  );
}
