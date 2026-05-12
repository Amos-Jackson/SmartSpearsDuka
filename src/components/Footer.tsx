import { Link } from "@tanstack/react-router";
import { Phone, Mail, MapPin, Facebook, Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-secondary text-secondary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-4 md:px-8">
        <div>
          <div className="font-display text-xl font-extrabold">
            El-Shadai<span className="text-gradient-brand">Spear</span>Parts
          </div>
          <p className="mt-3 text-sm text-secondary-foreground/70">
            Duka linaloaminika la spea za pikipiki Tanzania. Ubora na bei nzuri kwa kila mteja.
          </p>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider">Viungo</h4>
          <ul className="mt-4 space-y-2 text-sm text-secondary-foreground/70">
            <li><Link to="/" className="hover:text-primary transition-smooth">Nyumbani</Link></li>
            <li><Link to="/bidhaa" className="hover:text-primary transition-smooth">Bidhaa</Link></li>
            <li><Link to="/kuhusu" className="hover:text-primary transition-smooth">Kuhusu Sisi</Link></li>
            <li><Link to="/wasiliana" className="hover:text-primary transition-smooth">Wasiliana</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider">Wasiliana Nasi</h4>
          <ul className="mt-4 space-y-3 text-sm text-secondary-foreground/70">
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /><a href="tel:+255742327678">0742 327 678</a></li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /><a href="mailto:info@elshadai.co.tz">info@elshadai.co.tz</a></li>
            <li className="flex items-start gap-2"><MapPin className="h-4 w-4 mt-0.5 text-primary" />Dar es Salaam, Tanzania</li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-bold uppercase tracking-wider">Tufuate</h4>
          <div className="mt-4 flex gap-3">
            <a href="#" className="rounded-full bg-secondary-foreground/10 p-2.5 hover:bg-primary hover:text-primary-foreground transition-smooth"><Facebook className="h-4 w-4" /></a>
            <a href="#" className="rounded-full bg-secondary-foreground/10 p-2.5 hover:bg-primary hover:text-primary-foreground transition-smooth"><Instagram className="h-4 w-4" /></a>
          </div>
        </div>
      </div>
      <div className="border-t border-secondary-foreground/10 py-5 text-center text-xs text-secondary-foreground/60">
        amosjackson2026-ElshadaiSpearParts | haki zote zimehifadhiwa
      </div>
    </footer>
  );
}
