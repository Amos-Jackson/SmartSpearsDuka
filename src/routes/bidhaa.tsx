import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Loader2 } from "lucide-react";
import { ProductCard, type CardProduct } from "@/components/ProductCard";
import { useProducts, useCategories } from "@/lib/products-db";

// Fallback images by category slug
import piston from "@/assets/product-piston.jpg";
import chain from "@/assets/product-chain.jpg";
import brake from "@/assets/product-brake.jpg";
import light from "@/assets/product-light.jpg";
import tire from "@/assets/product-tire.jpg";
import mirror from "@/assets/product-mirror.jpg";

const FALLBACK: Record<string, string> = {
  engine: piston,
  maendeshi: chain,
  breki: brake,
  taa: light,
  matairi: tire,
  vingine: mirror,
};

export const Route = createFileRoute("/bidhaa")({
  head: () => ({
    meta: [
      { title: "Bidhaa — El-ShadaiSpearParts" },
      { name: "description", content: "Tazama spea zote za pikipiki — engine, breki, taa, matairi na zaidi." },
    ],
  }),
  component: BidhaaPage,
});

function BidhaaPage() {
  const [q, setQ] = useState("");
  const [catId, setCatId] = useState<string | "Zote">("Zote");

  const products = useProducts();
  const categories = useCategories();

  const items: CardProduct[] = useMemo(() => {
    const list = products.data ?? [];
    return list
      .filter((p) => (catId === "Zote" || p.category_id === catId))
      .filter((p) => q === "" || p.jina.toLowerCase().includes(q.toLowerCase()))
      .map((p) => {
        const slug = categories.data?.find((c) => c.id === p.category_id)?.slug ?? "vingine";
        return {
          id: p.id,
          jina: p.jina,
          category: categories.data?.find((c) => c.id === p.category_id)?.jina ?? "",
          bei: Number(p.bei_mteja),
          stock: p.stock,
          picha: p.picha_url || FALLBACK[slug] || mirror,
        };
      });
  }, [products.data, categories.data, q, catId]);

  return (
    <section className="mx-auto max-w-7xl px-6 py-12 md:px-8 md:py-16">
      <header className="text-center">
        <h1 className="font-display text-4xl font-extrabold md:text-6xl">
          Bidhaa <span className="text-gradient-brand">Zetu</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Chunguza mkusanyiko wetu wa spea za pikipiki za ubora wa juu.
        </p>
      </header>

      {/* Search + Filter */}
      <div className="mt-10 flex flex-col gap-4 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tafuta bidhaa..."
            className="w-full rounded-full border border-border bg-card py-3.5 pl-11 pr-4 text-sm shadow-card-soft focus:outline-none focus:ring-2 focus:ring-ring transition-smooth"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto md:overflow-visible">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-muted-foreground" />
          <button
            onClick={() => setCatId("Zote")}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-smooth ${
              catId === "Zote" ? "bg-gradient-brand text-primary-foreground shadow-glow" : "border border-border bg-card hover:bg-accent"
            }`}
          >Zote</button>
          {(categories.data ?? []).map((c) => (
            <button
              key={c.id}
              onClick={() => setCatId(c.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-smooth ${
                catId === c.id ? "bg-gradient-brand text-primary-foreground shadow-glow" : "border border-border bg-card hover:bg-accent"
              }`}
            >{c.jina}</button>
          ))}
        </div>
      </div>

      {/* Shelf Grid */}
      <div className="mt-10 rounded-3xl bg-gradient-shelf p-5 shadow-shelf md:p-8">
        {products.isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : products.error ? (
          <p className="py-16 text-center text-destructive">Imeshindwa kupakia bidhaa. Tafadhali jaribu tena.</p>
        ) : items.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">Hakuna bidhaa iliyopatikana.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </div>
    </section>
  );
}
