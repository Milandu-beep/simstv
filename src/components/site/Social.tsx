import { Facebook, Instagram, Youtube } from "lucide-react";
import { useSocials } from "@/lib/content";

function TikTok({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.77.12V9.77a5.7 5.7 0 1 0 4.91 5.63V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.24-1.48Z" />
    </svg>
  );
}

const NETWORKS = [
  { name: "Facebook", key: "facebook", Icon: Facebook },
  { name: "TikTok", key: "tiktok", Icon: TikTok },
  { name: "YouTube", key: "youtube", Icon: Youtube },
  { name: "Instagram", key: "instagram", Icon: Instagram },
] as const;

export function SocialIcons() {
  const socials = useSocials();
  const socialLinks = NETWORKS.map((n) => ({ ...n, href: socials[n.key] })).filter((n) => n.href);
  if (socialLinks.length === 0) return null;
  return (
    <div className="flex gap-3">
      {socialLinks.map(({ name, href, Icon }) => (
        <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name}
          className="grid size-10 place-items-center rounded-full border border-border text-foreground transition-colors hover:border-primary hover:bg-primary">
          <Icon className="size-4" />
        </a>
      ))}
    </div>
  );
}
