import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Target, Eye, Award, Users, Wrench } from "lucide-react";

export const Route = createFileRoute("/kuhusu")({
  head: () => ({
    meta: [
      { title: "Kuhusu Sisi — El-ShadaiSpearParts" },
      { name: "description", content: "Jifunze zaidi kuhusu El-ShadaiSpearParts — duka linaloaminika la spea za pikipiki." },
    ],
  }),
  component: KuhusuPage,
});

function KuhusuPage() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16 md:px-8 md:py-24">
      <motion.header
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center"
      >
        <span className="rounded-full bg-accent px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-accent-foreground">
          Kuhusu Sisi
        </span>
        <h1 className="mt-4 font-display text-4xl font-extrabold md:text-6xl">
          Tunajenga <span className="text-gradient-brand">Imani</span> Tangu Mwanzo
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
          El-ShadaiSpearParts ni duka la kisasa la spea za pikipiki nchini Tanzania, lililoanzishwa kwa lengo la kutoa bidhaa bora kwa wateja wetu kote nchini.
        </p>
      </motion.header>

      <div className="mt-16 grid gap-6 md:grid-cols-2">
        {[
          { icon: Target, title: "Dhamira Yetu", body: "Kutoa spea bora za pikipiki kwa bei nzuri na huduma ya hali ya juu kwa kila mteja Tanzania." },
          { icon: Eye, title: "Ndoto Yetu", body: "Kuwa duka la kwanza linaloaminika kwa spea za pikipiki Afrika Mashariki." },
          { icon: Award, title: "Ubora Wetu", body: "Tunafanya kazi na wazalishaji wanaoaminika tu — kila bidhaa imepimwa kabla ya kufika kwako." },
          { icon: Users, title: "Wateja Wetu", body: "Wateja ndiyo nguvu yetu. Tunajitahidi kila siku kuwapa uzoefu mzuri zaidi." },
        ].map((c, i) => (
          <motion.div
            key={c.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="group rounded-2xl border border-border bg-card p-7 shadow-card-soft transition-smooth hover:shadow-glow hover:-translate-y-1"
          >
            <div className="inline-flex rounded-2xl bg-gradient-brand p-3 text-primary-foreground shadow-glow transition-smooth group-hover:scale-110">
              <c.icon className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold">{c.title}</h2>
            <p className="mt-2 text-muted-foreground">{c.body}</p>
          </motion.div>
        ))}
      </div>

      {/* MAFUNDI */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-16 overflow-hidden rounded-3xl border border-border bg-card p-8 shadow-card-soft md:p-12"
      >
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
          <div className="inline-flex shrink-0 rounded-2xl bg-gradient-brand p-4 text-primary-foreground shadow-glow">
            <Wrench className="h-8 w-8" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-extrabold md:text-3xl">Mafundi Wabobezi wa Pikipiki</h2>
            <p className="mt-3 text-muted-foreground">
              Pamoja na kuuza spea bora, <strong className="text-foreground">mafundi wetu waliobobea</strong> wapo tayari kukuhudumia
              kwa <strong className="text-foreground">utengenezaji bora wa pikipiki za aina zote</strong> — Boxer, Bajaj, TVS, Honda,
              Yamaha, Suzuki na nyinginezo. Wanapatikana kwetu kila siku kwa <strong className="text-foreground">huduma ya haraka,
              ya bei nafuu na yenye uhakika</strong>.
            </p>
          </div>
        </div>
      </motion.div>

      <div className="mt-16 grid gap-6 rounded-3xl bg-gradient-hero p-10 text-center text-white shadow-glow md:grid-cols-3">
        {[
          { n: "5,000+", l: "Wateja Walioridhika" },
          { n: "500+", l: "Bidhaa Tofauti" },
          { n: "10+", l: "Miaka ya Uzoefu" },
        ].map((s) => (
          <div key={s.l}>
            <div className="font-display text-4xl font-extrabold text-gradient-brand md:text-5xl">{s.n}</div>
            <div className="mt-1 text-sm text-white/80">{s.l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
