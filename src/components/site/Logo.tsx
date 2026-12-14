import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { siteContentQuery } from "@/lib/content";

export const DEFAULT_LOGO_DARK_BG = "/logo-simstv.png";
export const DEFAULT_LOGO_LIGHT_BG = "/logo-simstv-dark.png";

/** Logos à utiliser : ceux envoyés dans l'admin, sinon ceux d'origine. */
export function useLogos() {
  const { data } = useQuery(siteContentQuery());
  const onDark = data?.['logo_dark_bg']?.trim() || DEFAULT_LOGO_DARK_BG;
  const customLight = data?.['logo_light_bg']?.trim();
  // Sans version claire envoyée : logo d'origine pour fond clair, ou à défaut le logo personnalisé.
  const onLight = customLight || (data?.['logo_dark_bg']?.trim() ? onDark : DEFAULT_LOGO_LIGHT_BG);
  return { onDark, onLight };
}

export function Logo({ className = "h-10" }: { className?: string }) {
  const { onDark, onLight } = useLogos();
  return (
    <Link to="/" aria-label="SIM'S TV – Accueil" className="inline-flex shrink-0 items-center">
      <img src={onDark} alt="SIM'S TV" className={`hidden w-auto max-w-[220px] object-contain dark:block ${className}`} />
      <img src={onLight} alt="SIM'S TV" className={`block w-auto max-w-[220px] object-contain dark:hidden ${className}`} />
    </Link>
  );
}
