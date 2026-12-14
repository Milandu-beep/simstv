import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { ArrowLeft, Facebook, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { articleQuery } from "@/lib/content";
import { CategoryBadge, fmtDate } from "@/components/site/Cards";
import { DEFAULT_IMAGE, SITE_NAME, SITE_URL, absoluteUrl, jsonLd, pageHead } from "@/lib/seo";

export const Route = createFileRoute("/article/$slug")({
  loader: async ({ context, params }) => {
    const a = await context.queryClient.ensureQueryData(articleQuery(params.slug));
    if (!a) throw notFound();
    return { title: a.title, excerpt: a.excerpt, image: a.image_url, publishedAt: a.published_at, section: a.categories?.name ?? null };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Article | SIM'S TV" }, { name: "robots", content: "noindex" }] };
    const path = `/article/${params.slug}`;
    const h = pageHead(loaderData.title, loaderData.excerpt, path, { image: loaderData.image, type: "article" });
    return {
      meta: [
        ...h.meta,
        { property: "article:published_time", content: loaderData.publishedAt },
        ...(loaderData.section ? [{ property: "article:section", content: loaderData.section }] : []),
      ],
      links: h.links,
      scripts: [jsonLd({
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        headline: loaderData.title,
        description: loaderData.excerpt,
        image: [loaderData.image ? absoluteUrl(loaderData.image) : DEFAULT_IMAGE],
        datePublished: loaderData.publishedAt,
        mainEntityOfPage: absoluteUrl(path),
        ...(loaderData.section ? { articleSection: loaderData.section } : {}),
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        publisher: { "@type": "NewsMediaOrganization", name: SITE_NAME, logo: { "@type": "ImageObject", url: DEFAULT_IMAGE } },
      })],
    };
  },
  component: ArticlePage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl text-foreground">Article introuvable</h1>
      <Link to="/actualites" search={{}} className="mt-4 inline-block text-primary">Retour aux actualités</Link>
    </div>
  ),
  errorComponent: () => <p className="py-24 text-center text-muted-foreground">Impossible de charger cet article.</p>,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { data: a } = useSuspenseQuery(articleQuery(slug));
  useEffect(() => {
    if (a) void supabase.rpc("increment_article_views", { _id: a.id });
  }, [a]);
  if (!a) return null;

  const share = (net: "wa" | "fb") => {
    const url = window.location.href;
    const href = net === "wa"
      ? `https://wa.me/?text=${encodeURIComponent(`${a.title} – ${url}`)}`
      : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
    window.open(href, "_blank", "noopener");
  };
  const back = a.categories?.section === "culture" ? "/culture" : "/actualites";

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <Link to={back} search={{}} className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Retour</Link>
      {a.categories && <CategoryBadge>{a.categories.name}</CategoryBadge>}
      <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-foreground md:text-5xl">{a.title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">{fmtDate(a.published_at)} · Rédaction SIM'S TV</p>
      {a.image_url && <img src={a.image_url} alt="" fetchPriority="high" className="mt-6 aspect-video w-full rounded-md object-cover" />}
      <p className="mt-6 text-lg font-medium text-foreground">{a.excerpt}</p>
      <div className="mt-6 space-y-4 whitespace-pre-line leading-relaxed text-foreground/90">{a.content}</div>
      <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-border pt-6">
        <span className="text-sm font-semibold uppercase text-muted-foreground">Partager</span>
        <button type="button" onClick={() => share("wa")} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"><MessageCircle className="size-4" /> WhatsApp</button>
        <button type="button" onClick={() => share("fb")} className="inline-flex items-center gap-2 rounded-md bg-secondary px-4 py-2 text-sm font-bold text-secondary-foreground"><Facebook className="size-4" /> Facebook</button>
      </div>
    </article>
  );
}
