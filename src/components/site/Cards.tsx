import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Play } from "lucide-react";
import type { Article, Emission, Video } from "@/lib/content";
import { youtubeThumb } from "@/lib/youtube";

export const fmtDate = (d: string) => format(new Date(d), "d MMMM yyyy", { locale: fr });

export function CategoryBadge({ children }: { children: React.ReactNode }) {
  return <span className="inline-block bg-primary px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary-foreground">{children}</span>;
}

export function ArticleCard({ a }: { a: Article }) {
  return (
    <Link to="/article/$slug" params={{ slug: a.slug }} className="group block overflow-hidden rounded-md bg-card">
      <div className="aspect-video overflow-hidden bg-muted">
        {a.image_url && <img src={a.image_url} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />}
      </div>
      <div className="space-y-2 p-4">
        {a.categories && <CategoryBadge>{a.categories.name}</CategoryBadge>}
        <h3 className="font-display text-lg font-semibold leading-snug text-card-foreground group-hover:text-primary">{a.title}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">{a.excerpt}</p>
        <p className="text-xs text-muted-foreground">{fmtDate(a.published_at)}</p>
      </div>
    </Link>
  );
}

export function VideoThumb({ v }: { v: Video }) {
  return (
    <Link to="/videos" hash={`video-${v.id}`} className="group block">
      <div className="relative aspect-video overflow-hidden rounded-md bg-muted">
        <img src={youtubeThumb(v.youtube_url)} alt="" loading="lazy" className="size-full object-cover opacity-80 transition-opacity group-hover:opacity-100" />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110"><Play className="ml-1 size-6 fill-current" /></span>
        </span>
        {v.duration && <span className="absolute bottom-2 right-2 bg-header px-1.5 py-0.5 text-xs text-foreground">{v.duration}</span>}
      </div>
      <p className="mt-2 text-xs font-bold uppercase text-primary">{v.category}</p>
      <h3 className="font-display text-lg font-semibold text-foreground">{v.title}</h3>
    </Link>
  );
}

export function EmissionCard({ e }: { e: Emission }) {
  return (
    <div className="overflow-hidden rounded-md bg-card">
      <div className="aspect-video bg-muted">{e.image_url && <img src={e.image_url} alt="" loading="lazy" className="size-full object-cover" />}</div>
      <div className="space-y-2 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">{e.schedule}</p>
        <h3 className="font-display text-2xl font-bold uppercase text-card-foreground">{e.name}</h3>
        <p className="text-sm text-muted-foreground">{e.description}</p>
        {e.presenter && <p className="text-sm text-foreground">Présenté par <span className="font-semibold">{e.presenter}</span></p>}
      </div>
    </div>
  );
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b border-border pb-3">
      <h2 className="border-l-4 border-primary pl-3 font-display text-2xl font-bold uppercase text-foreground md:text-3xl">{children}</h2>
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="border-b border-border bg-header">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <h1 className="font-display text-4xl font-bold uppercase text-foreground md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-muted-foreground">{subtitle}</p>}
        <div className="mt-4 h-1 w-16 bg-primary" />
      </div>
    </div>
  );
}
