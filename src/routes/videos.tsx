import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Eye, Play } from "lucide-react";
import { z } from "zod";
import { videosQuery } from "@/lib/content";
import { youtubeId, youtubeThumb } from "@/lib/youtube";
import { PageHeader } from "@/components/site/Cards";
import { pageMeta } from "@/lib/seo";

const CATS = ["Reportages", "JT 20H", "Interviews"];

export const Route = createFileRoute("/videos")({
  validateSearch: z.object({ cat: z.string().optional() }),
  head: () => ({ meta: pageMeta("Vidéos & Reportages", "Reportages, JT 20H et interviews de SIM'S TV.") }),
  loader: ({ context }) => context.queryClient.ensureQueryData(videosQuery()),
  component: Videos,
});

function Player({ url, title }: { url: string; title: string }) {
  const [play, setPlay] = useState(false);
  const id = youtubeId(url);
  if (play && id)
    return <iframe className="aspect-video w-full rounded-md" src={`https://www.youtube.com/embed/${id}?autoplay=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />;
  return (
    <button type="button" onClick={() => setPlay(true)} aria-label={`Lire ${title}`} className="group relative block aspect-video w-full overflow-hidden rounded-md bg-muted">
      <img src={youtubeThumb(url)} alt="" loading="lazy" className="size-full object-cover opacity-80 group-hover:opacity-100" />
      <span className="absolute inset-0 grid place-items-center"><span className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:scale-110"><Play className="ml-1 size-7 fill-current" /></span></span>
    </button>
  );
}

function Videos() {
  const { cat } = Route.useSearch();
  const { data } = useSuspenseQuery(videosQuery());
  const list = cat ? data.filter((v) => v.category === cat) : data;
  const chip = "whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-semibold";
  return (
    <>
      <PageHeader title="Vidéos & Reportages" subtitle="Nos reportages, journaux et interviews." />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-2">
          <Link to="/videos" search={{}} className={`${chip} ${!cat ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"}`}>Toutes</Link>
          {CATS.map((c) => (
            <Link key={c} to="/videos" search={{ cat: c }} className={`${chip} ${cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"}`}>{c}</Link>
          ))}
        </div>
        {list.length === 0 ? <p className="py-16 text-center text-muted-foreground">Aucune vidéo pour le moment.</p> : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((v) => (
              <div key={v.id} id={`video-${v.id}`} className="scroll-mt-24">
                <Player url={v.youtube_url} title={v.title} />
                <p className="mt-3 text-xs font-bold uppercase text-primary">{v.category}</p>
                <h2 className="font-display text-lg font-semibold text-foreground">{v.title}</h2>
                <p className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                  {v.duration && <span>{v.duration}</span>}
                  <span className="inline-flex items-center gap-1"><Eye className="size-3" />{v.views.toLocaleString("fr-FR")} vues</span>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
