import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Radio } from "lucide-react";
import { articlesQuery, emissionsQuery, videosQuery } from "@/lib/content";
import { ArticleCard, CategoryBadge, EmissionCard, SectionTitle, VideoThumb, fmtDate } from "@/components/site/Cards";
import { SocialIcons } from "@/components/site/Social";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SIM'S TV – La chaîne du Kongo Central" },
      { name: "description", content: "Toute l'actualité du Kongo Central, de la RDC et du monde, la culture congolaise, nos vidéos et émissions." },
      { property: "og:title", content: "SIM'S TV – La chaîne du Kongo Central" },
      { property: "og:description", content: "Actualités, culture, vidéos et émissions depuis Matadi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(articlesQuery()),
      context.queryClient.ensureQueryData(videosQuery()),
      context.queryClient.ensureQueryData(emissionsQuery()),
    ]),
  component: Index,
});

function Index() {
  const { data: articles } = useSuspenseQuery(articlesQuery());
  const { data: videos } = useSuspenseQuery(videosQuery());
  const { data: emissions } = useSuspenseQuery(emissionsQuery());
  const hero = articles.find((a) => a.featured) ?? articles[0];
  const rest = articles.filter((a) => a.id !== hero?.id);
  const side = rest.slice(0, 2);
  const grid = rest.slice(2, 5);

  return (
    <div>
      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-6 lg:grid-cols-3">
        {hero && (
          <Link to="/article/$slug" params={{ slug: hero.slug }} className="group relative block min-h-[420px] overflow-hidden rounded-md lg:col-span-2 lg:min-h-[540px]">
            {hero.image_url && <img src={hero.image_url} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />}
            <div className="absolute inset-0 bg-scrim" />
            <div className="absolute inset-x-0 bottom-0 space-y-3 p-5 md:p-8">
              <CategoryBadge>À la Une – Kongo Central</CategoryBadge>
              <h1 className="font-display text-3xl font-bold leading-tight text-foreground md:text-5xl">{hero.title}</h1>
              <p className="max-w-2xl text-muted-foreground md:text-lg">{hero.excerpt}</p>
              <span className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-bold uppercase text-primary-foreground">
                Lire l'article <ArrowRight className="size-4" />
              </span>
            </div>
          </Link>
        )}
        <div className="flex flex-col gap-4">
          {side.map((a) => (
            <Link key={a.id} to="/article/$slug" params={{ slug: a.slug }} className="group grid grid-cols-[120px_minmax(0,1fr)] gap-3 rounded-md bg-card p-3 lg:grid-cols-1">
              <div className="aspect-video overflow-hidden rounded-sm bg-muted">
                {a.image_url && <img src={a.image_url} alt="" className="size-full object-cover" />}
              </div>
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-bold uppercase text-primary">{a.categories?.name}</p>
                <h2 className="font-display font-semibold leading-snug text-foreground group-hover:text-primary lg:text-lg">{a.title}</h2>
                <p className="text-xs text-muted-foreground">{fmtDate(a.published_at)}</p>
              </div>
            </Link>
          ))}
          <div className="flex flex-1 flex-col justify-center rounded-md bg-primary p-6 text-primary-foreground">
            <Radio className="mb-3 size-8" />
            <p className="text-xs font-bold uppercase tracking-widest">Bientôt</p>
            <p className="font-display text-2xl font-bold uppercase">SIM'S TV en direct</p>
            <p className="mt-1 text-sm opacity-90">Le live arrive en V2.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <SectionTitle action={<Link to="/actualites" className="text-sm font-semibold text-primary">Toute l'actualité →</Link>}>À la Une</SectionTitle>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {grid.map((a) => <ArticleCard key={a.id} a={a} />)}
        </div>
      </section>

      <section className="bg-header py-10">
        <div className="mx-auto max-w-7xl px-4">
          <SectionTitle action={<Link to="/videos" className="text-sm font-semibold text-primary">Toutes les vidéos →</Link>}>Vidéos & Reportages</SectionTitle>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {videos.slice(0, 3).map((v) => <VideoThumb key={v.id} v={v} />)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <SectionTitle action={<Link to="/emissions" className="text-sm font-semibold text-primary">Programme →</Link>}>Nos Émissions</SectionTitle>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {emissions.slice(0, 3).map((e) => <EmissionCard key={e.id} e={e} />)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col items-start justify-between gap-6 rounded-md border border-border bg-card p-8 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl font-bold uppercase text-foreground">Suivez-nous</h2>
            <p className="text-muted-foreground">Retrouvez SIM'S TV sur Facebook, TikTok, YouTube et Instagram.</p>
          </div>
          <SocialIcons />
        </div>
      </section>
    </div>
  );
}
