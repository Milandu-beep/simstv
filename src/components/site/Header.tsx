import { Link } from "@tanstack/react-router";
import { Menu, Play, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export const NAV = [
  { to: "/", label: "Accueil" },
  { to: "/actualites", label: "Actualités" },
  { to: "/culture", label: "Culture" },
  { to: "/videos", label: "Vidéos" },
  { to: "/emissions", label: "Nos Émissions" },
  { to: "/presentation", label: "Présentation" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-header">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }}
              className="px-3 py-2 text-sm font-medium uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground data-[status=active]:shadow-[inset_0_-2px_0_var(--primary)]">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/videos" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-bold uppercase text-primary-foreground transition-opacity hover:opacity-90">
            <Play className="size-4 fill-current" /> Regarder
          </Link>
          <button type="button" onClick={() => setOpen((o) => !o)} className="grid size-10 place-items-center text-foreground lg:hidden" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border bg-header lg:hidden" aria-label="Mobile">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: n.to === "/" }}
              className="block border-b border-border px-4 py-3 font-display text-lg uppercase text-foreground data-[status=active]:text-primary">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
