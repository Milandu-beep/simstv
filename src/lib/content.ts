import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Category = Tables<"categories">;
export type Article = Tables<"articles"> & {
  categories: { name: string; slug: string; section: string } | null;
};
export type Video = Tables<"videos">;
export type Emission = Tables<"emissions">;

export const SOCIALS = {
  facebook: "https://www.facebook.com/simstv",
  tiktok: "https://www.tiktok.com/@simstv",
  youtube: "https://www.youtube.com/@simstv",
  instagram: "https://www.instagram.com/simstv",
  email: "simstvofficiel@gmail.com",
  whatsapp: "+243 000 000 000",
};

export const articlesQuery = (section?: string, cat?: string) =>
  queryOptions({
    queryKey: ["articles", section ?? "all", cat ?? "all"],
    queryFn: async () => {
      let q = supabase
        .from("articles")
        .select("*, categories!inner(name, slug, section)")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(60);
      if (section) q = q.eq("categories.section", section);
      if (cat) q = q.eq("categories.slug", cat);
      const { data, error } = await q;
      if (error) throw error;
      return data as Article[];
    },
  });

export const articleQuery = (slug: string) =>
  queryOptions({
    queryKey: ["article", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("articles")
        .select("*, categories(name, slug, section)")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      if (error) throw error;
      return data as Article | null;
    },
  });

export const categoriesQuery = (section: string) =>
  queryOptions({
    queryKey: ["categories", section],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("section", section)
        .order("position");
      if (error) throw error;
      return data;
    },
  });

export const videosQuery = () =>
  queryOptions({
    queryKey: ["videos"],
    queryFn: async () => {
      const { data, error } = await supabase.from("videos").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const emissionsQuery = () =>
  queryOptions({
    queryKey: ["emissions"],
    queryFn: async () => {
      const { data, error } = await supabase.from("emissions").select("*").order("position");
      if (error) throw error;
      return data;
    },
  });

export const siteContentQuery = () =>
  queryOptions({
    queryKey: ["site_content"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_content").select("key, value");
      if (error) throw error;
      const out: Record<string, string> = {};
      for (const r of data) out[r.key] = r.value;
      return out;
    },
  });

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
