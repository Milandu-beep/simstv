import { Link } from "@tanstack/react-router";
import { Mail, MapPin } from "lucide-react";
import { useSocials } from "@/lib/content";
import { NAV } from "./Header";
import { Logo } from "./Logo";
import { SocialIcons } from "./Social";

export function Footer() {
  const socials = useSocials();
  return (
    <footer className="mt-16 border-t-4 border-primary bg-header">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-3">
        <div className="space-y-4">
          <Logo className="h-16" />
          <p className="text-sm text-muted-foreground">La chaîne médiatique du Kongo Central. Actualité, culture et débats, au plus près de vous.</p>
          <SocialIcons />
        </div>
        <nav className="grid grid-cols-2 gap-2 text-sm" aria-label="Pied de page">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="text-muted-foreground hover:text-foreground">{n.label}</Link>
          ))}
        </nav>
        <div className="space-y-3 text-sm text-muted-foreground">
          <a href={`mailto:${socials.email}`} className="flex items-center gap-2 hover:text-foreground"><Mail className="size-4 text-primary" />{socials.email}</a>
          <p className="flex items-center gap-2"><MapPin className="size-4 text-primary" />Matadi, Kongo Central, RDC</p>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">© 2026 SIM'S TV. Tous droits réservés.</div>
    </footer>
  );
}
