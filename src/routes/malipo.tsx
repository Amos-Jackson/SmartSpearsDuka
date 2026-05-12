import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, Upload, CheckCircle2, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { formatTSh } from "@/lib/products-db";

export const Route = createFileRoute("/malipo")({
  head: () => ({ meta: [{ title: "Malipo — El-ShadaiSpearParts" }] }),
  component: MalipoPage,
});

const NAMBARI: Record<string, string> = {
  mpesa: "0742 327 678 (Amos Jackson)",
  halopesa: "0742 327 678 (Amos Jackson)",
};

function MalipoPage() {
  const { user, loading } = useAuth();
  const { items, jumla, clear } = useCart();
  const navigate = useNavigate();

  const [jinaMteja, setJinaMteja] = useState("");
  const [simu, setSimu] = useState("");
  const [anwani, setAnwani] = useState("");
  const [maelezo, setMaelezo] = useState("");
  const [njia, setNjia] = useState<"mpesa" | "halopesa">("mpesa");
  const [reference, setReference] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (loading) return <div className="flex justify-center py-24"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  if (!user) {
    return (
      <section className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-bold">Tafadhali ingia</h1>
        <p className="mt-2 text-sm text-muted-foreground">Unahitaji akaunti ili kuweka oda.</p>
        <Link to="/ingia" className="mt-6 inline-flex rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground">Ingia</Link>
      </section>
    );
  }

  if (done) {
    return (
      <section className="mx-auto max-w-md px-6 py-24 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-success" />
        <h1 className="mt-4 font-display text-2xl font-extrabold">Asante!</h1>
        <p className="mt-2 text-muted-foreground">Oda yako imepokelewa. Tutawasiliana nawe muda mfupi ujao kuhakikisha malipo yako.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/profile" className="rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow">Angalia Oda Zako</Link>
          <Link to="/bidhaa" className="rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold">Endelea kununua</Link>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-bold">Cart yako ni tupu</h1>
        <Link to="/bidhaa" className="mt-6 inline-flex rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground">Tazama Bidhaa</Link>
      </section>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!file) { toast.error("Tafadhali pakia screenshot ya malipo"); return; }
    setBusy(true);
    try {
      // 1. Create order
      const { data: order, error: oErr } = await supabase
        .from("orders")
        .insert({ user_id: user!.id, jina_mteja: jinaMteja, simu_mteja: simu, anwani, maelezo, jumla })
        .select("id")
        .single();
      if (oErr) throw oErr;

      // 2. Insert order items
      const orderItems = items.map((i) => ({
        order_id: order.id, product_id: i.id, jina: i.jina,
        bei: i.bei, idadi: i.idadi, jumla_ndogo: i.bei * i.idadi,
      }));
      const { error: iErr } = await supabase.from("order_items").insert(orderItems);
      if (iErr) throw iErr;

      // 3. Upload screenshot
      const path = `${user!.id}/${order.id}-${Date.now()}-${file.name}`;
      const { error: upErr } = await supabase.storage.from("payment-proofs").upload(path, file, { upsert: false });
      if (upErr) throw upErr;

      // 4. Insert payment proof
      const { error: pErr } = await supabase.from("payment_proofs").insert({
        order_id: order.id, user_id: user!.id, njia, kiasi: jumla, reference, screenshot_url: path,
      });
      if (pErr) throw pErr;

      clear();
      setDone(true);
      toast.success("Oda imewasilishwa kikamilifu!");
    } catch (err: any) {
      toast.error(err?.message ?? "Hitilafu imejitokeza");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-6 py-12 md:px-8">
      <h1 className="font-display text-3xl font-extrabold md:text-5xl">Malipo na <span className="text-gradient-brand">Uthibitisho</span></h1>
      <p className="mt-2 text-muted-foreground">Lipa kupitia M-Pesa au HaloPesa kisha pakia screenshot ya muamala.</p>

      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr,360px]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card-soft">
            <h2 className="font-display text-lg font-bold">Maelezo ya Mteja</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input required value={jinaMteja} onChange={(e) => setJinaMteja(e.target.value)} placeholder="Jina kamili"
                className="rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              <input required value={simu} onChange={(e) => setSimu(e.target.value)} placeholder="Namba ya simu"
                className="rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              <input value={anwani} onChange={(e) => setAnwani(e.target.value)} placeholder="Anwani / mahali (mfano: Kariakoo)"
                className="rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring sm:col-span-2" />
              <textarea value={maelezo} onChange={(e) => setMaelezo(e.target.value)} placeholder="Maelezo ya ziada (hiari)" rows={2}
                className="rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring sm:col-span-2" />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-card-soft">
            <h2 className="font-display text-lg font-bold">Njia ya Malipo</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {(["mpesa", "halopesa"] as const).map((n) => (
                <button type="button" key={n} onClick={() => setNjia(n)}
                  className={`rounded-2xl border p-4 text-left transition-smooth ${njia === n ? "border-primary bg-accent shadow-glow" : "border-border bg-card hover:bg-accent"}`}>
                  <Smartphone className="h-5 w-5 text-primary" />
                  <div className="mt-2 font-display font-bold uppercase">{n === "mpesa" ? "M-Pesa" : "HaloPesa"}</div>
                  <div className="text-xs text-muted-foreground">{NAMBARI[n]}</div>
                </button>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-muted p-4 text-sm">
              <div className="font-semibold">Hatua:</div>
              <ol className="mt-1 list-decimal space-y-1 pl-5 text-muted-foreground">
                <li>Tuma <strong>{formatTSh(jumla)}</strong> kwa namba: <strong>{NAMBARI[njia]}</strong></li>
                <li>Andika namba ya muamala (reference) hapo chini</li>
                <li>Pakia screenshot ya uthibitisho</li>
              </ol>
            </div>
            <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Reference / Transaction ID"
              className="mt-4 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 border-dashed border-border bg-background p-4 hover:border-primary transition-smooth">
              <span className="flex items-center gap-2 text-sm">
                <Upload className="h-4 w-4 text-primary" />
                {file ? file.name : "Pakia screenshot ya malipo"}
              </span>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
              <span className="rounded-full bg-gradient-brand px-3 py-1.5 text-xs font-semibold text-primary-foreground">Chagua faili</span>
            </label>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-card-soft">
          <h2 className="font-display text-lg font-bold">Muhtasari wa Oda</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-2">
                <span className="truncate">{i.jina} × {i.idadi}</span>
                <span className="font-semibold">{formatTSh(i.bei * i.idadi)}</span>
              </li>
            ))}
          </ul>
          <div className="my-4 border-t border-border" />
          <div className="flex justify-between font-display text-xl font-bold">
            <span>Jumla</span><span className="text-gradient-brand">{formatTSh(jumla)}</span>
          </div>
          <button type="submit" disabled={busy}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Wasilisha Oda"}
          </button>
        </aside>
      </form>
    </section>
  );
}
