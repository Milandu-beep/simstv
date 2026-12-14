import { Link } from "@tanstack/react-router";
import type { Article, Category } from "@/lib/content";
import { ArticleCard } from "./Cards";

export function ArticleList({ from, categories, active, articles }: { from: "/actualites" | "/culture"; categories: Category[]; active: string | undefined; articles: Article[] }) {
  const chip = "whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors";
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-2">
        <Link to={from} search={{}} className={`${chip} ${!active ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}>Tous</Link>
        {categories.map((c) => (
          <Link key={c.id} to={from} search={{ cat: c.slug }} className={`${chip} ${active === c.slug ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}>{c.name}</Link>
        ))}
      </div>
      {articles.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">Aucun article dans cette catégorie pour le moment.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{articles.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
      )}
    </div>
  );
}
