import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminTitle } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const { data } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const [a, v, e, av, vv] = await Promise.all([
        supabase.from("articles").select("id", { count: "exact", head: true }).eq("status", "published"),
        supabase.from("videos").select("id", { count: "exact", head: true }),
        supabase.from("emissions").select("id", { count: "exact", head: true }),
        supabase.from("articles").select("views"),
        supabase.from("videos").select("views"),
      ]);
      const views = (av.data ?? []).reduce((s, r) => s + r.views, 0) + (vv.data ?? []).reduce((s, r) => s + r.views, 0);
      return { articles: a.count ?? 0, videos: v.count ?? 0, emissions: e.count ?? 0, views };
    },
  });
  const stats = [
    ["Articles publiés", data?.articles],
    ["Vidéos", data?.videos],
    ["Émissions", data?.emissions],
    ["Vues", data?.views],
  ] as const;
  return (
    <>
      <AdminTitle>Tableau de bord</AdminTitle>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([l, n]) => (
          <div key={l} className="rounded-md border-l-4 border-primary bg-card p-5">
            <p className="text-xs font-semibold uppercase text-muted-foreground">{l}</p>
            <p className="mt-2 font-display text-4xl font-bold text-foreground">{n === undefined ? "…" : n.toLocaleString("fr-FR")}</p>
          </div>
        ))}
      </div>
    </>
  );
}
