import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Shield, Truck, Wrench, Star, Phone } from "lucide-react";
import heroImg from "@/assets/hero-parts.jpg";
import { ProductCard } from "@/components/ProductCard";
import { useProducts, useCategories } from "@/lib/products-db";

import piston from "@/assets/product-piston.jpg";
import chain from "@/assets/product-chain.jpg";
import brake from "@/assets/product-brake.jpg";
import light from "@/assets/product-light.jpg";
import tire from "@/assets/product-tire.jpg";
import mirror from "@/assets/product-mirror.jpg";

const FALLBACK: Record<string, string> = {
  engine: piston, maendeshi: chain, breki: brake, taa: light, matairi: tire, vingine: mirror,
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "El-ShadaiSpearParts — Nyumbani" },
      { name: "description", content: "Duka bora la spea za pikipiki Tanzania. Karibu uangalie bidhaa zetu mpya." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const products = useProducts();
  const categories = useCategories();
  const featured = (products.data ?? []).slice(0, 4).map((p) => {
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
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-hero text-white">
        <div className="absolute inset-0 opacity-40">
          <img src={heroImg} alt="" className="h-full w-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/40 to-transparent dark:from-background/95" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-24 md:grid-cols-2 md:px-8 md:py-32">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="flex flex-col justify-center"
          >
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary backdrop-blur">
              <Star className="h-3.5 w-3.5 fill-primary" /> #1 Tanzania
            </span>
            <h1 className="mt-5 font-display text-5xl font-extrabold leading-[1.05] text-foreground md:text-7xl">
              Spea za <span className="text-gradient-brand">Pikipiki</span><br />Bora Zaidi.
            </h1>
            <p className="mt-6 max-w-lg text-lg text-foreground/80">
              Karibu El-ShadaiSpearParts — duka linaloaminika la spea halisi za pikipiki. Tunatoa bidhaa za ubora wa juu kwa bei nzuri, na huduma ya haraka kwa wateja wetu wote.
            </p>
            <p className="mt-3 max-w-lg text-base text-foreground/70">
              Tunatambua umuhimu wa pikipiki yako. Ndiyo maana tumekusanya vipuri vya kweli kutoka kwa wazalishaji wanaoaminika duniani kote.
            </p>
            <p className="mt-3 max-w-lg text-base text-foreground/70">
              Lipa kwa urahisi kupitia M-Pesa au HaloPesa, na pata bidhaa zako popote ulipo Tanzania.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/bidhaa" className="group inline-flex items-center gap-2 rounded-full bg-gradient-brand px-7 py-4 text-sm font-semibold text-primary-foreground shadow-glow hover:scale-105 transition-smooth">
                Tazama Bidhaa <ArrowRight className="h-4 w-4 transition-smooth group-hover:translate-x-1" />
              </Link>
              <a href="tel:+255742327678" className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-7 py-4 text-sm font-semibold backdrop-blur hover:bg-accent transition-smooth">
                <Phone className="h-4 w-4" /> Piga Simu
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative hidden md:block"
          >
            <div className="absolute -inset-10 bg-gradient-brand opacity-30 blur-3xl" />
            <img src={heroImg} alt="Spea" className="relative rounded-3xl shadow-glow" />
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-6 py-16 md:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: Shield, t: "Ubora wa Asili", d: "Spea halisi kutoka kwa wazalishaji wanaoaminika." },
            { icon: Truck, t: "Usafirishaji Haraka", d: "Tunaleta bidhaa zako popote Tanzania." },
            { icon: Wrench, t: "Ushauri wa Kitaalamu", d: "Timu yetu inakusaidia kuchagua spea sahihi." },
          ].map((f, i) => (
            <motion.div
              key={f.t}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl border border-border bg-card p-6 shadow-card-soft transition-smooth hover:shadow-glow hover:-translate-y-1"
            >
              <div className="inline-flex rounded-2xl bg-gradient-brand p-3 text-primary-foreground shadow-glow">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold">{f.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-6 pb-8 md:px-8">
        <h2 className="font-display text-3xl font-extrabold md:text-4xl">Vikundi vya <span className="text-gradient-brand">Bidhaa</span></h2>
        <p className="mt-2 text-muted-foreground">Chagua kikundi unachohitaji</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {(categories.data ?? []).map((c) => (
            <Link key={c.id} to="/bidhaa" className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium hover:bg-gradient-brand hover:text-primary-foreground hover:border-transparent transition-smooth">
              {c.jina}
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS — SHELF */}
      <section className="mx-auto max-w-7xl px-6 py-16 md:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl font-extrabold md:text-4xl">Bidhaa <span className="text-gradient-brand">Maarufu</span></h2>
            <p className="mt-2 text-muted-foreground">Bidhaa zinazouzwa zaidi wiki hii</p>
          </div>
          <Link to="/bidhaa" className="hidden md:inline-flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2 transition-smooth">
            Zote <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 rounded-3xl bg-gradient-shelf p-6 shadow-shelf md:p-10">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 pb-20 md:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-hero p-10 text-center shadow-glow md:p-16">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-brand opacity-30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-primary/30 blur-3xl" />
          <h2 className="relative font-display text-3xl font-extrabold text-white md:text-5xl">
            Hupati unachotaka? <span className="text-gradient-brand">Tuwasiliane.</span>
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/80">
            Timu yetu iko tayari kukusaidia kupata spea sahihi kwa pikipiki yako.
          </p>
          <Link to="/wasiliana" className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-brand px-8 py-4 font-semibold text-primary-foreground shadow-glow hover:scale-105 transition-smooth">
            Wasiliana Nasi <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
