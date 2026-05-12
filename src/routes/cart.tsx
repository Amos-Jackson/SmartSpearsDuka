import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { formatTSh } from "@/lib/products-db";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — El-ShadaiSpearParts" }] }),
  component: CartPage,
});

function CartPage() {
  const { items, jumla, setQty, remove } = useCart();

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-md px-6 py-24 text-center">
        <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground" />
        <h1 className="mt-4 font-display text-2xl font-bold">Cart yako ni tupu</h1>
        <p className="mt-2 text-sm text-muted-foreground">Anza kuongeza bidhaa unazopenda.</p>
        <Link to="/bidhaa" className="mt-6 inline-flex rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow">
          Tazama Bidhaa
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-6 py-12 md:px-8">
      <h1 className="font-display text-3xl font-extrabold md:text-5xl">Cart <span className="text-gradient-brand">Yako</span></h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr,360px]">
        <ul className="space-y-3">
          {items.map((i) => (
            <li key={i.id} className="flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-card-soft">
              <img src={i.picha} alt={i.jina} className="h-20 w-20 rounded-xl object-cover" />
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="font-display font-semibold">{i.jina}</div>
                  <div className="text-sm text-muted-foreground">{formatTSh(i.bei)}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 rounded-full border border-border p-1">
                    <button onClick={() => setQty(i.id, i.idadi - 1)} className="rounded-full p-1.5 hover:bg-accent"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-8 text-center text-sm font-semibold">{i.idadi}</span>
                    <button onClick={() => setQty(i.id, i.idadi + 1)} className="rounded-full p-1.5 hover:bg-accent"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="font-display font-bold">{formatTSh(i.bei * i.idadi)}</div>
                  <button onClick={() => remove(i.id)} aria-label="Ondoa" className="rounded-full p-2 text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-card-soft">
          <h2 className="font-display text-lg font-bold">Muhtasari</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Jumla ndogo</span><span>{formatTSh(jumla)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Usafirishaji</span><span className="text-success">Ujadiliwe</span></div>
            <div className="my-3 border-t border-border" />
            <div className="flex justify-between font-display text-lg font-bold"><span>Jumla</span><span className="text-gradient-brand">{formatTSh(jumla)}</span></div>
          </div>
          <Link to="/malipo" className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow">
            Endelea kwa Malipo <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </section>
  );
}
