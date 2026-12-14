import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { siteContentQuery } from "@/lib/content";
import { PageHeader } from "@/components/site/Cards";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/presentation")({
  head: () => pageHead("Présentation", "L'histoire, la mission et la vision de SIM'S TV, chaîne du Kongo Central.", "/presentation"),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery()),
  component: Presentation,
});

function Presentation() {
  const { data: c } = useSuspenseQuery(siteContentQuery());
  return (
    <>
      <PageHeader title="Présentation SIM'S TV" subtitle="La chaîne médiatique du Kongo Central, depuis Matadi." />
      <div className="mx-auto max-w-5xl space-y-10 px-4 py-10">
        <section>
          <h2 className="mb-3 font-display text-2xl font-bold uppercase text-primary">Notre histoire</h2>
          <p className="whitespace-pre-line text-lg leading-relaxed text-foreground">{c["histoire"]}</p>
        </section>
        <div className="grid gap-6 md:grid-cols-2">
          {([["Mission", "mission"], ["Vision", "vision"]] as const).map(([t, k]) => (
            <section key={k} className="rounded-md border-t-4 border-primary bg-card p-6">
              <h2 className="mb-2 font-display text-2xl font-bold uppercase text-card-foreground">{t}</h2>
              <p className="whitespace-pre-line text-muted-foreground">{c[k]}</p>
            </section>
          ))}
        </div>
        <section>
          <h2 className="mb-3 font-display text-2xl font-bold uppercase text-primary">Équipe / Rédaction</h2>
          <p className="whitespace-pre-line leading-relaxed text-foreground">{c["equipe"]}</p>
        </section>
      </div>
    </>
  );
}
