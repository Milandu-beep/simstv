import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { articlesQuery, categoriesQuery } from "@/lib/content";
import { PageHeader } from "@/components/site/Cards";
import { ArticleList } from "@/components/site/ArticleList";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/culture")({
  validateSearch: z.object({ cat: z.string().optional() }),
  head: () => ({ meta: pageMeta("Culture & Divertissement", "Musique, artistes, événements et culture congolaise.") }),
  loaderDeps: ({ search }) => ({ cat: search.cat }),
  loader: ({ context, deps }) =>
    Promise.all([
      context.queryClient.ensureQueryData(articlesQuery("culture", deps.cat)),
      context.queryClient.ensureQueryData(categoriesQuery("culture")),
    ]),
  component: Page,
});

function Page() {
  const { cat } = Route.useSearch();
  const { data: articles } = useSuspenseQuery(articlesQuery("culture", cat));
  const { data: categories } = useSuspenseQuery(categoriesQuery("culture"));
  return (
    <>
      <PageHeader title="Culture & Divertissement" subtitle="Musique, artistes, événements et culture congolaise." />
      <ArticleList from="/culture" categories={categories} active={cat} articles={articles} />
    </>
  );
}
