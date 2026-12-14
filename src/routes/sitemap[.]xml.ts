import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { SITE_URL } from "@/lib/seo";

const STATIC_PAGES: { path: string; freq: string; priority: string }[] = [
  { path: "/", freq: "hourly", priority: "1.0" },
  { path: "/actualites", freq: "hourly", priority: "0.9" },
  { path: "/culture", freq: "daily", priority: "0.8" },
  { path: "/videos", freq: "daily", priority: "0.8" },
  { path: "/emissions", freq: "weekly", priority: "0.7" },
  { path: "/presentation", freq: "monthly", priority: "0.5" },
  { path: "/contact", freq: "monthly", priority: "0.5" },
];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { data } = await supabase
          .from("articles")
          .select("slug, published_at")
          .eq("status", "published")
          .order("published_at", { ascending: false })
          .limit(5000);
        const urls = [
          ...STATIC_PAGES.map((p) => `<url><loc>${SITE_URL}${p.path}</loc><changefreq>${p.freq}</changefreq><priority>${p.priority}</priority></url>`),
          ...(data ?? []).map((a) => `<url><loc>${SITE_URL}/article/${esc(encodeURIComponent(a.slug))}</loc><lastmod>${new Date(a.published_at).toISOString()}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
        return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=900" } });
      },
    },
  },
});
