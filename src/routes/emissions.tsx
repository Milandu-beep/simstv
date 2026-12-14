import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Clock, User } from "lucide-react";
import { emissionsQuery } from "@/lib/content";
import { PageHeader } from "@/components/site/Cards";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/emissions")({
  head: () => pageHead("Nos Émissions", "JT 20H, Débat du Jour, Culture & Voix : le programme de SIM'S TV.", "/emissions"),
  loader: ({ context }) => context.queryClient.ensureQueryData(emissionsQuery()),
  component: Emissions,
});

function Emissions() {
  const { data } = useSuspenseQuery(emissionsQuery());
  return (
    <>
      <PageHeader title="Nos Émissions" subtitle="Le programme de la chaîne du Kongo Central." />
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        {data.map((e, i) => (
          <div key={e.id} className={`grid overflow-hidden rounded-md bg-card md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
            <div className="aspect-video bg-muted md:aspect-auto">{e.image_url && <img src={e.image_url} alt="" loading={i ? "lazy" : "eager"} className="size-full object-cover" />}</div>
            <div className="space-y-4 p-6 md:p-10">
              <h2 className="font-display text-3xl font-bold uppercase text-card-foreground md:text-4xl">{e.name}</h2>
              <p className="text-muted-foreground">{e.description}</p>
              <p className="flex items-center gap-2 text-foreground"><Clock className="size-4 text-primary" />{e.schedule}</p>
              {e.presenter && <p className="flex items-center gap-2 text-foreground"><User className="size-4 text-primary" />{e.presenter}</p>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
