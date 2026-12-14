/** Adresse publique du site. Réglez VITE_SITE_URL sur Vercel quand le nom de domaine sera branché. */
export const SITE_URL = (import.meta.env['VITE_SITE_URL'] || "https://simstv.vercel.app").replace(/\/+$/, "");
export const SITE_NAME = "SIM'S TV";
export const DEFAULT_IMAGE = `${SITE_URL}/logo-simstv.png`;

export function absoluteUrl(pathOrUrl: string) {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

/** Balises de tête pour une page : titre, description, aperçu de partage et URL canonique. */
export function pageHead(title: string, description: string, path: string, opts: { image?: string | null; type?: "website" | "article"; fullTitle?: boolean } = {}) {
  const t = opts.fullTitle ? title : `${title} | ${SITE_NAME}`;
  const url = absoluteUrl(path);
  const image = opts.image ? absoluteUrl(opts.image) : DEFAULT_IMAGE;
  return {
    meta: [
      { title: t },
      { name: "description", content: description },
      { property: "og:title", content: t },
      { property: "og:description", content: description },
      { property: "og:type", content: opts.type ?? "website" },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "fr_FR" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: image },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export function jsonLd(data: unknown) {
  return { type: "application/ld+json", children: JSON.stringify(data) };
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "NewsMediaOrganization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: DEFAULT_IMAGE,
  description: "Chaîne médiatique du Kongo Central (RDC) : actualités, culture, vidéos et émissions depuis Matadi.",
  address: { "@type": "PostalAddress", addressLocality: "Matadi", addressRegion: "Kongo Central", addressCountry: "CD" },
};
