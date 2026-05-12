import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Save, ShoppingBag, User as UserIcon, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { formatTSh } from "@/lib/products-db";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Wasifu Wangu — El-ShadaiSpearParts" }] }),
  component: ProfilePage,
});

const STATUS_LABEL: Record<string, string> = {
  mpya: "Mpya", imethibitishwa: "Imethibitishwa", inasafirishwa: "Inasafirishwa",
  imekamilika: "Imekamilika", imeghairiwa: "Imeghairiwa",
};

function ProfilePage() {
  const { user, loading, roles } = useAuth();
  const [jina, setJina] = useState("");
  const [simu, setSimu] = useState("");
  const [busy, setBusy] = useState(false);

  const profile = useQuery({
    enabled: !!user,
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const orders = useQuery({
    enabled: !!user,
    queryKey: ["my-orders", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (profile.data) {
      setJina(profile.data.jina_kamili ?? "");
      setSimu(profile.data.simu ?? "");
    }
  }, [profile.data]);

  if (loading) return <div className="flex justify-center py-24"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  if (!user) return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <h1 className="font-display text-2xl font-bold">Tafadhali ingia</h1>
      <Link to="/ingia" className="mt-6 inline-flex rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground">Ingia</Link>
    </div>
  );

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.from("profiles").upsert({ id: user!.id, jina_kamili: jina, simu });
      if (error) throw error;
      toast.success("Wasifu umehifadhiwa");
      profile.refetch();
    } catch (err: any) {
      toast.error(err?.message ?? "Imeshindwa kuhifadhi");
    } finally { setBusy(false); }
  }

  return (
    <section className="mx-auto max-w-5xl px-6 py-12 md:px-8">
      <header className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-brand text-2xl font-bold text-primary-foreground shadow-glow">
          {(jina || user.email || "?").slice(0, 1).toUpperCase()}
        </div>
        <div>
          <h1 className="font-display text-3xl font-extrabold">{jina || "Wasifu Wangu"}</h1>
          <p className="text-sm text-muted-foreground">{user.email} · {roles.join(", ") || "mteja"}</p>
        </div>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[360px,1fr]">
        <form onSubmit={save} className="h-fit space-y-3 rounded-2xl border border-border bg-card p-6 shadow-card-soft">
          <h2 className="font-display text-lg font-bold">Hariri Wasifu</h2>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={jina} onChange={(e) => setJina(e.target.value)} placeholder="Jina kamili"
              className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={simu} onChange={(e) => setSimu(e.target.value)} placeholder="Namba ya simu"
              className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input disabled value={user.email ?? ""}
              className="w-full rounded-xl border border-border bg-muted py-3 pl-10 pr-4 text-sm text-muted-foreground" />
          </div>
          <button type="submit" disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" /> Hifadhi</>}
          </button>
        </form>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-card-soft">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold"><ShoppingBag className="h-5 w-5" /> Oda Zangu</h2>
          {orders.isLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>
          ) : (orders.data ?? []).length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">Bado hujaweka oda yoyote.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {orders.data!.map((o: any) => (
                <li key={o.id} className="flex items-center justify-between rounded-xl border border-border bg-background p-4">
                  <div>
                    <div className="font-mono text-xs text-muted-foreground">#{o.id.slice(0, 8)}</div>
                    <div className="text-sm font-semibold">{new Date(o.created_at).toLocaleString("sw-TZ")}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-display font-bold text-gradient-brand">{formatTSh(Number(o.jumla))}</div>
                    <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-semibold uppercase">{STATUS_LABEL[o.status] ?? o.status}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
