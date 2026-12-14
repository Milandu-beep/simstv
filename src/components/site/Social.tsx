import { AtSign, Clock, Facebook, Ghost, Instagram, Linkedin, Mail, MapPin, MessageCircle, Phone, Send, Twitter, Youtube } from "lucide-react";
import type { ComponentType } from "react";
import { useSocials, type SocialKey } from "@/lib/content";

type IconType = ComponentType<{ className?: string; style?: React.CSSProperties }>;

function TikTok({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.77.12V9.77a5.7 5.7 0 1 0 4.91 5.63V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.24-1.48Z" />
    </svg>
  );
}

/** Réseaux proposés dans l'admin et affichés sur le site, dans cet ordre. */
export const NETWORKS: { key: SocialKey; name: string; Icon: IconType; color: string; placeholder: string }[] = [
  { key: "facebook", name: "Facebook", Icon: Facebook, color: "#1877F2", placeholder: "https://www.facebook.com/..." },
  { key: "instagram", name: "Instagram", Icon: Instagram, color: "#E4405F", placeholder: "https://www.instagram.com/..." },
  { key: "tiktok", name: "TikTok", Icon: TikTok, color: "var(--foreground)", placeholder: "https://www.tiktok.com/@..." },
  { key: "youtube", name: "YouTube", Icon: Youtube, color: "#FF0000", placeholder: "https://www.youtube.com/@..." },
  { key: "x", name: "X (Twitter)", Icon: Twitter, color: "var(--foreground)", placeholder: "https://x.com/..." },
  { key: "whatsapp_channel", name: "Chaîne WhatsApp", Icon: MessageCircle, color: "#25D366", placeholder: "https://whatsapp.com/channel/..." },
  { key: "telegram", name: "Telegram", Icon: Send, color: "#26A5E4", placeholder: "https://t.me/..." },
  { key: "linkedin", name: "LinkedIn", Icon: Linkedin, color: "#0A66C2", placeholder: "https://www.linkedin.com/company/..." },
  { key: "threads", name: "Threads", Icon: AtSign, color: "var(--foreground)", placeholder: "https://www.threads.net/@..." },
  { key: "snapchat", name: "Snapchat", Icon: Ghost, color: "#FFFC00", placeholder: "https://www.snapchat.com/add/..." },
];

/** Coordonnées affichées sur la page Contact et dans le pied de page. */
export const CONTACT_FIELDS: { key: SocialKey; label: string; Icon: IconType; type: string; placeholder: string }[] = [
  { key: "email", label: "E-mail", Icon: Mail, type: "email", placeholder: "contact@exemple.com" },
  { key: "phone", label: "Téléphone", Icon: Phone, type: "tel", placeholder: "+243 ..." },
  { key: "whatsapp", label: "WhatsApp", Icon: MessageCircle, type: "tel", placeholder: "+243 ..." },
  { key: "address", label: "Adresse", Icon: MapPin, type: "text", placeholder: "Matadi, Kongo Central, RDC" },
  { key: "hours", label: "Horaires", Icon: Clock, type: "text", placeholder: "Lun – Ven, 08:00 – 17:00" },
];

/** Lien cliquable pour une coordonnée (mailto, tel, WhatsApp), ou null si c'est du texte simple. */
export function contactHref(key: SocialKey, value: string): string | null {
  const digits = value.replace(/[^\d+]/g, "");
  if (key === "email") return `mailto:${value}`;
  if (key === "phone") return `tel:${digits}`;
  if (key === "whatsapp") return `https://wa.me/${digits.replace(/^\+/, "")}`;
  return null;
}

export function SocialIcons() {
  const socials = useSocials();
  const links = NETWORKS.filter((n) => socials[n.key]);
  if (links.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {links.map(({ key, name, Icon }) => (
        <a key={key} href={socials[key]} target="_blank" rel="noreferrer" aria-label={name} title={name}
          className="grid size-10 place-items-center rounded-full border border-border text-foreground transition-colors hover:border-primary hover:bg-primary">
          <Icon className="size-4" />
        </a>
      ))}
    </div>
  );
}

/** Liste des coordonnées renseignées, avec icône et lien cliquable. */
export function ContactList({ className = "" }: { className?: string }) {
  const socials = useSocials();
  return (
    <ul className={`space-y-3 ${className}`}>
      {CONTACT_FIELDS.filter((f) => socials[f.key]).map(({ key, label, Icon }) => {
        const value = socials[key];
        const href = contactHref(key, value);
        return (
          <li key={key} className="flex items-start gap-3">
            <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
            <span className="sr-only">{label} : </span>
            {href ? <a href={href} target={key === "whatsapp" ? "_blank" : undefined} rel="noreferrer" className="break-all hover:text-foreground">{value}</a> : <span>{value}</span>}
          </li>
        );
      })}
    </ul>
  );
}
