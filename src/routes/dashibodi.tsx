import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LayoutDashboard, Package, ShoppingBag, Users, Plus, Trash2, Loader2, X, Image as ImageIcon, Check } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { formatTSh } from "@/lib/products-db";

export const Route = createFileRoute("/dashibodi")({
  head: () => ({ meta: [{ title: "Dashibodi — El-ShadaiSpearParts" }] }),
  component: DashibodiPage,
});

const STATUS_LABEL: Record<string, string> = {
  mpya: "Mpya", imethibitishwa: "Imethibitishwa", inasafirishwa: "Inasafirishwa",
  imekamilika: "Imekamilika", imeghairiwa: "Imeghairiwa",
};
const STATUSES = ["mpya", "imethibitishwa", "inasafirishwa", "imekamilika", "imeghairiwa"] as const;

function DashibodiPage() {
  const { user, isStaff, loading, roles } = useAuth();
  const [tab, setTab] = useState<"muhtasari" | "bidhaa" | "oda">("muhtasari");

  if (loading) return <div className="mx-auto max-w-7xl px-6 py-16 text-center text-muted-foreground">Inapakia…</div>;

  if (!user) return (
    <div className="mx-auto max-w-md px-6 py-16 text-center">
      <h1 className="font-display text-2xl font-bold">Tafadhali ingia</h1>
      <Link to="/ingia" className="mt-6 inline-flex rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground">Ingia</Link>
    </div>
  );

  if (!isStaff) return (
    <div className="mx-auto max-w-md px-6 py-16 text-center">
      <h1 className="font-display text-2xl font-bold">Hauruhusiwi</h1>
      <p className="mt-2 text-sm text-muted-foreground">Dashibodi ni kwa wafanyakazi tu (admin/muuzaji). Jukumu lako: <strong>{roles.join(", ") || "mteja"}</strong>.</p>
      <Link to="/bidhaa" className="mt-6 inline-flex rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground">Tazama Bidhaa</Link>
    </div>
  );

  return (
    <section className="mx-auto max-w-7xl px-6 py-12 md:px-8">
      <header>
        <h1 className="font-display text-3xl font-extrabold md:text-5xl">
          Dashibodi <span className="text-gradient-brand">{roles.includes("admin") ? "ya Admin" : "ya Muuzaji"}</span>
        </h1>
        <p className="mt-2 text-muted-foreground">Karibu, {user.email}</p>
      </header>

      <div className="mt-8 inline-flex rounded-full bg-muted p-1">
        {(["muhtasari", "bidhaa", "oda"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition-smooth ${tab === t ? "bg-gradient-brand text-primary-foreground shadow-glow" : "text-muted-foreground hover:text-foreground"}`}>
            {t === "muhtasari" ? "Muhtasari" : t === "bidhaa" ? "Bidhaa" : "Oda"}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === "muhtasari" && <Muhtasari />}
        {tab === "bidhaa" && <BidhaaAdmin />}
        {tab === "oda" && <OdaAdmin />}
      </div>
    </section>
  );
}

function Muhtasari() {
  const stats = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const [products, orders, users] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id,jumla,status"),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
      ]);
      return {
        products: products.count ?? 0,
        users: users.count ?? 0,
        orders: orders.data?.length ?? 0,
        mapato: (orders.data ?? []).reduce((s, o: any) => s + Number(o.jumla || 0), 0),
      };
    },
  });
  const cards = [
    { label: "Bidhaa", value: stats.data?.products ?? 0, icon: Package },
    { label: "Oda", value: stats.data?.orders ?? 0, icon: ShoppingBag },
    { label: "Wateja", value: stats.data?.users ?? 0, icon: Users },
    { label: "Mapato (TZS)", value: new Intl.NumberFormat("sw-TZ").format(stats.data?.mapato ?? 0), icon: LayoutDashboard },
  ];
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="rounded-2xl border border-border bg-card p-6 shadow-card-soft">
          <div className="flex items-center justify-between">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{c.label}</div>
            <c.icon className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="mt-3 font-display text-3xl font-bold">{c.value}</div>
        </div>
      ))}
    </div>
  );
}

function BidhaaAdmin() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const products = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*, categories(jina)").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await supabase.from("categories").select("id,jina").order("jina")).data ?? [],
  });

  async function delProduct(id: string) {
    if (!confirm("Una uhakika unataka kufuta bidhaa hii?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Imefutwa"); qc.invalidateQueries({ queryKey: ["admin-products"] }); qc.invalidateQueries({ queryKey: ["products"] }); }
  }

  return (
    <div>
      <div className="flex justify-between">
        <h2 className="font-display text-xl font-bold">Simamia Bidhaa</h2>
        <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-full bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow">
          <Plus className="h-4 w-4" /> Ongeza Bidhaa
        </button>
      </div>

      {products.isLoading ? <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div> : (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-border bg-card shadow-card-soft">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Picha</th>
                <th className="px-4 py-3">Jina</th>
                <th className="px-4 py-3">Kundi</th>
                <th className="px-4 py-3">Bei (Mteja)</th>
                <th className="px-4 py-3">Bei (Muuzaji)</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {(products.data ?? []).map((p: any) => (
                <tr key={p.id} className="border-t border-border">
                  <td className="px-4 py-3">{p.picha_url ? <img src={p.picha_url} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted"><ImageIcon className="h-4 w-4 text-muted-foreground" /></div>}</td>
                  <td className="px-4 py-3 font-medium">{p.jina}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.categories?.jina ?? "-"}</td>
                  <td className="px-4 py-3 font-semibold">{formatTSh(Number(p.bei_mteja))}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatTSh(Number(p.bei_muuzaji))}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${p.stock <= 5 ? "bg-destructive/15 text-destructive" : "bg-success/15 text-success"}`}>{p.stock}</span></td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => delProduct(p.id)} className="rounded-full p-2 text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open && <BidhaaModal categories={categories.data ?? []} onClose={() => setOpen(false)} onSaved={() => { qc.invalidateQueries({ queryKey: ["admin-products"] }); qc.invalidateQueries({ queryKey: ["products"] }); setOpen(false); }} />}
    </div>
  );
}

function BidhaaModal({ categories, onClose, onSaved }: { categories: any[]; onClose: () => void; onSaved: () => void }) {
  const [jina, setJina] = useState("");
  const [maelezo, setMaelezo] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [beiMteja, setBeiMteja] = useState("");
  const [beiMuuzaji, setBeiMuuzaji] = useState("");
  const [stock, setStock] = useState("0");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      let picha_url: string | null = null;
      if (file) {
        const path = `${Date.now()}-${file.name}`;
        const { error: upErr } = await supabase.storage.from("products").upload(path, file, { upsert: false });
        if (upErr) throw upErr;
        const { data } = supabase.storage.from("products").getPublicUrl(path);
        picha_url = data.publicUrl;
      }
      const { error } = await supabase.from("products").insert({
        jina, maelezo: maelezo || null, category_id: categoryId || null,
        bei_mteja: Number(beiMteja), bei_muuzaji: Number(beiMuuzaji),
        stock: Number(stock), picha_url, is_active: true,
      });
      if (error) throw error;
      toast.success("Bidhaa imeongezwa");
      onSaved();
    } catch (err: any) {
      toast.error(err?.message ?? "Imeshindwa");
    } finally { setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-glow">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold">Ongeza Bidhaa</h3>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-accent"><X className="h-4 w-4" /></button>
        </div>
        <div className="mt-4 space-y-3">
          <input required value={jina} onChange={(e) => setJina(e.target.value)} placeholder="Jina la bidhaa"
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm" />
          <textarea value={maelezo} onChange={(e) => setMaelezo(e.target.value)} placeholder="Maelezo (hiari)" rows={2}
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm" />
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm">
            <option value="">-- Chagua kundi --</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.jina}</option>)}
          </select>
          <div className="grid grid-cols-3 gap-3">
            <input required type="number" min="0" value={beiMteja} onChange={(e) => setBeiMteja(e.target.value)} placeholder="Bei Mteja"
              className="rounded-xl border border-border bg-background px-3 py-3 text-sm" />
            <input required type="number" min="0" value={beiMuuzaji} onChange={(e) => setBeiMuuzaji(e.target.value)} placeholder="Bei Muuzaji"
              className="rounded-xl border border-border bg-background px-3 py-3 text-sm" />
            <input required type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Stock"
              className="rounded-xl border border-border bg-background px-3 py-3 text-sm" />
          </div>
          <label className="flex cursor-pointer items-center justify-between rounded-xl border-2 border-dashed border-border bg-background p-3 text-sm hover:border-primary">
            <span className="flex items-center gap-2"><ImageIcon className="h-4 w-4 text-primary" /> {file ? file.name : "Picha ya bidhaa (hiari)"}</span>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold">Chagua</span>
          </label>
          <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Hifadhi"}
          </button>
        </div>
      </form>
    </div>
  );
}

function OdaAdmin() {
  const qc = useQueryClient();
  const orders = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*), payment_proofs(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("orders").update({ status: status as any }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Imebadilishwa"); qc.invalidateQueries({ queryKey: ["admin-orders"] }); }
  }
  async function approveProof(id: string) {
    const { error } = await supabase.from("payment_proofs").update({ imethibitishwa: true }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Malipo yamethibitishwa"); qc.invalidateQueries({ queryKey: ["admin-orders"] }); }
  }
  async function getProofUrl(path: string) {
    const { data } = await supabase.storage.from("payment-proofs").createSignedUrl(path, 60);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  }

  if (orders.isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-bold">Oda za Wateja</h2>
      {(orders.data ?? []).length === 0 && <p className="text-sm text-muted-foreground">Bado hakuna oda yoyote.</p>}
      {(orders.data ?? []).map((o: any) => (
        <div key={o.id} className="rounded-2xl border border-border bg-card p-5 shadow-card-soft">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="font-mono text-xs text-muted-foreground">#{o.id.slice(0, 8)}</div>
              <div className="font-display text-lg font-bold">{o.jina_mteja || "—"} <span className="text-sm font-normal text-muted-foreground">· {o.simu_mteja || ""}</span></div>
              <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("sw-TZ")} · {o.anwani || ""}</div>
            </div>
            <div className="text-right">
              <div className="font-display text-xl font-bold text-gradient-brand">{formatTSh(Number(o.jumla))}</div>
              <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}
                className="mt-1 rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold">
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
            </div>
          </div>

          <ul className="mt-3 divide-y divide-border rounded-xl border border-border bg-background text-sm">
            {(o.order_items ?? []).map((it: any) => (
              <li key={it.id} className="flex justify-between gap-2 px-3 py-2">
                <span>{it.jina} × {it.idadi}</span>
                <span className="font-semibold">{formatTSh(Number(it.jumla_ndogo))}</span>
              </li>
            ))}
          </ul>

          {(o.payment_proofs ?? []).map((pp: any) => (
            <div key={pp.id} className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted p-3 text-sm">
              <div>
                <div className="font-semibold uppercase">{pp.njia}</div>
                <div className="text-xs text-muted-foreground">Ref: {pp.reference || "-"} · {formatTSh(Number(pp.kiasi))}</div>
              </div>
              <div className="flex gap-2">
                {pp.screenshot_url && <button onClick={() => getProofUrl(pp.screenshot_url)} className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold">Tazama Risiti</button>}
                {!pp.imethibitishwa ? (
                  <button onClick={() => approveProof(pp.id)} className="inline-flex items-center gap-1 rounded-full bg-success px-3 py-1.5 text-xs font-semibold text-white"><Check className="h-3 w-3" /> Thibitisha</button>
                ) : <span className="rounded-full bg-success/15 px-3 py-1.5 text-xs font-semibold text-success">Imethibitishwa</span>}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
