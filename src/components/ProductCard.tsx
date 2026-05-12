import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { ShoppingCart, Eye } from "lucide-react";
import { formatTSh } from "@/lib/products-db";
import { useCart } from "@/hooks/useCart";

export interface CardProduct {
  id: string;
  jina: string;
  category: string;
  bei: number;
  stock: number;
  picha: string;
}

export function ProductCard({ product, index = 0 }: { product: CardProduct; index?: number }) {
  const lowStock = product.stock <= 5;
  const { add } = useCart();
  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;
    add({ id: product.id, jina: product.jina, bei: product.bei, picha: product.picha, stock: product.stock });
  };
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      whileHover={{ y: -6 }}
      className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-card-soft transition-smooth hover:shadow-glow"
    >
      <Link to="/bidhaa/$id" params={{ id: product.id }} className="relative block aspect-square overflow-hidden bg-gradient-shelf">
        <img
          src={product.picha}
          alt={product.jina}
          loading="lazy"
          className="h-full w-full object-cover transition-smooth group-hover:scale-110"
        />
        {lowStock && (
          <span className="absolute left-3 top-3 rounded-full bg-destructive px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-destructive-foreground">
            Stock {product.stock}
          </span>
        )}
        <div className="absolute inset-0 flex items-end justify-center gap-2 bg-gradient-to-t from-foreground/60 to-transparent p-4 opacity-0 transition-smooth group-hover:opacity-100">
          <span className="flex items-center gap-1.5 rounded-full bg-background/95 px-3 py-2 text-xs font-semibold backdrop-blur-md">
            <Eye className="h-3.5 w-3.5" /> Tazama
          </span>
          <button onClick={handleAdd} disabled={product.stock <= 0}
            className="flex items-center gap-1.5 rounded-full bg-gradient-brand px-3 py-2 text-xs font-semibold text-primary-foreground transition-smooth disabled:opacity-50">
            <ShoppingCart className="h-3.5 w-3.5" /> Cart
          </button>
        </div>
      </Link>
      <div className="p-4">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{product.category}</div>
        <Link to="/bidhaa/$id" params={{ id: product.id }} className="mt-1 block font-display font-semibold leading-tight hover:text-primary transition-smooth">
          {product.jina}
        </Link>
        <div className="mt-3 flex items-end justify-between">
          <div>
            <div className="text-[10px] text-muted-foreground">Bei</div>
            <div className="font-display text-lg font-bold text-gradient-brand">{formatTSh(product.bei)}</div>
          </div>
          <button onClick={handleAdd} disabled={product.stock <= 0}
            aria-label="Ongeza cart"
            className="rounded-full bg-accent p-2 hover:bg-gradient-brand hover:text-primary-foreground transition-smooth disabled:opacity-50">
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
