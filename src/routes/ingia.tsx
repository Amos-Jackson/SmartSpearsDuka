import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Mail, Lock, User as UserIcon, Phone, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/ingia")({
  head: () => ({ meta: [{ title: "Ingia — El-ShadaiSpearParts" }] }),
  component: IngiaPage,
});

function IngiaPage() {
  const [tab, setTab] = useState<"ingia" | "jiunge">("ingia");
  const [jina, setJina] = useState("");
  const [simu, setSimu] = useState("");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [busy, setBusy] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate({ to: "/bidhaa" });
  }, [user, navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      if (tab === "ingia") {
        const { error } = await supabase.auth.signInWithPassword({ email, password: pwd });
        if (error) throw error;
        toast.success("Karibu tena!");
        navigate({ to: "/bidhaa" });
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password: pwd,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: { jina_kamili: jina, simu },
          },
        });
        if (error) throw error;
        toast.success("Akaunti imeundwa! Angalia barua pepe yako kuthibitisha.");
        setTab("ingia");
      }
    } catch (err: any) {
      const msg = err?.message ?? "Hitilafu imejitokeza";
      if (msg.toLowerCase().includes("invalid login")) toast.error("Barua pepe au nenosiri si sahihi");
      else if (msg.toLowerCase().includes("already registered")) toast.error("Akaunti tayari ipo. Tafadhali ingia.");
      else toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-6 py-16">
      <div className="w-full rounded-3xl border border-border bg-card p-8 shadow-card-soft">
        <div className="text-center">
          <img src={logo} alt="" className="mx-auto h-16 w-16" />
          <h1 className="mt-3 font-display text-2xl font-extrabold">
            {tab === "ingia" ? "Karibu Tena" : "Fungua Akaunti"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {tab === "ingia" ? "Ingia kwenye akaunti yako" : "Jiunge na El-ShadaiSpearParts"}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-full bg-muted p-1">
          {(["ingia", "jiunge"] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)}
              className={`rounded-full py-2 text-sm font-semibold transition-smooth ${
                tab === t ? "bg-gradient-brand text-primary-foreground shadow-glow" : "text-muted-foreground"
              }`}>
              {t === "ingia" ? "Ingia" : "Jiunge"}
            </button>
          ))}
        </div>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          {tab === "jiunge" && (
            <>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input required value={jina} onChange={(e) => setJina(e.target.value)}
                  placeholder="Jina kamili" maxLength={120}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input value={simu} onChange={(e) => setSimu(e.target.value)}
                  placeholder="Namba ya simu (mfano: 0712 345 678)" maxLength={20}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </>
          )}
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="Barua pepe" maxLength={255}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input required type="password" minLength={6} value={pwd} onChange={(e) => setPwd(e.target.value)}
              placeholder="Nenosiri (herufi 6+)"
              className="w-full rounded-xl border border-border bg-background px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <button type="submit" disabled={busy}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-brand px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow hover:scale-[1.02] transition-smooth disabled:opacity-60 disabled:cursor-not-allowed">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : (
              <>
                {tab === "ingia" ? "Ingia" : "Fungua Akaunti"} <ArrowRight className="h-4 w-4 transition-smooth group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Au endelea kama mgeni —{" "}
          <Link to="/bidhaa" className="font-semibold text-primary hover:underline">tazama bidhaa</Link>
        </p>
      </div>
    </section>
  );
}
