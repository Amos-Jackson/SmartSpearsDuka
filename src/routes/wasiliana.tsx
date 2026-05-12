import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, Mail, MapPin, MessageCircle, Send } from "lucide-react";

export const Route = createFileRoute("/wasiliana")({
  head: () => ({
    meta: [
      { title: "Wasiliana Nasi — El-ShadaiSpearParts" },
      { name: "description", content: "Wasiliana na El-ShadaiSpearParts kwa simu, WhatsApp au email." },
    ],
  }),
  component: WasilianaPage,
});

const PHONE = "+255742327678";
const WHATSAPP = "255742327678";
const EMAIL = "info@elshadai.co.tz";

function WasilianaPage() {
  const [form, setForm] = useState({ jina: "", email: "", ujumbe: "" });
  const [sent, setSent] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 4000);
    setForm({ jina: "", email: "", ujumbe: "" });
  };

  return (
    <section className="mx-auto max-w-7xl px-6 py-16 md:px-8 md:py-24">
      <header className="text-center">
        <h1 className="font-display text-4xl font-extrabold md:text-6xl">
          Wasiliana <span className="text-gradient-brand">Nasi</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Tuko hapa kukusaidia. Chagua njia inayokufaa zaidi.
        </p>
      </header>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        <a href={`tel:${PHONE}`} className="group rounded-2xl border border-border bg-card p-6 shadow-card-soft transition-smooth hover:shadow-glow hover:-translate-y-1">
          <div className="inline-flex rounded-2xl bg-gradient-brand p-3 text-primary-foreground shadow-glow transition-smooth group-hover:scale-110">
            <Phone className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold">Piga Simu</h3>
          <p className="mt-1 text-sm text-muted-foreground">{PHONE}</p>
        </a>
        <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" className="group rounded-2xl border border-border bg-card p-6 shadow-card-soft transition-smooth hover:shadow-glow hover:-translate-y-1">
          <div className="inline-flex rounded-2xl bg-success p-3 text-white shadow-glow transition-smooth group-hover:scale-110">
            <MessageCircle className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold">WhatsApp</h3>
          <p className="mt-1 text-sm text-muted-foreground">Andika ujumbe wa haraka</p>
        </a>
        <a href={`mailto:${EMAIL}`} className="group rounded-2xl border border-border bg-card p-6 shadow-card-soft transition-smooth hover:shadow-glow hover:-translate-y-1">
          <div className="inline-flex rounded-2xl bg-secondary p-3 text-secondary-foreground shadow-glow transition-smooth group-hover:scale-110">
            <Mail className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold">Email</h3>
          <p className="mt-1 text-sm text-muted-foreground break-all">{EMAIL}</p>
        </a>
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        {/* Form */}
        <form onSubmit={onSubmit} className="rounded-3xl border border-border bg-card p-8 shadow-card-soft">
          <h2 className="font-display text-2xl font-bold">Tutumie Ujumbe</h2>
          <div className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Jina</label>
              <input required value={form.jina} onChange={(e) => setForm({ ...form, jina: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</label>
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ujumbe</label>
              <textarea required rows={5} value={form.ujumbe} onChange={(e) => setForm({ ...form, ujumbe: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-gradient-brand px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow hover:scale-105 transition-smooth">
              <Send className="h-4 w-4" /> Tuma Ujumbe
            </button>
            {sent && <p className="text-sm font-medium text-success">Asante! Ujumbe wako umetumwa.</p>}
          </div>
        </form>

        {/* Map */}
        <div className="overflow-hidden rounded-3xl border border-border shadow-card-soft">
          <div className="bg-secondary px-6 py-5 text-secondary-foreground">
            <div className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" /><h3 className="font-display text-lg font-bold">Mahali Tulipo</h3></div>
            <p className="mt-1 text-sm text-secondary-foreground/70">Dar es Salaam, Tanzania</p>
          </div>
          <iframe
            title="Ramani"
            src="https://www.google.com/maps?q=Dar+es+Salaam&output=embed"
            className="h-80 w-full border-0"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
