import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Category = Tables<"categories">;
export type Article = Tables<"articles"> & {
  categories: { name: string; slug: string; section: string } | null;
};
export type Video = Tables<"videos">;
export type Emission = Tables<"emissions">;

// Valeurs par défaut. Les vraies valeurs se règlent dans Admin > Contenu (table site_content).
export const SOCIALS = {
  facebook: "",
  instagram: "",
  tiktok: "",
  youtube: "",
  x: "",
  whatsapp_channel: "",
  telegram: "",
  linkedin: "",
  threads: "",
  snapchat: "",
  email: "simstvofficiel@gmail.com",
  phone: "",
  whatsapp: "",
  address: "Matadi, Kongo Central, RDC",
  hours: "",
};
export type SocialKey = keyof typeof SOCIALS;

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

/** Liens sociaux et coordonnées : valeur saisie dans l'admin, sinon valeur par défaut. */
export function useSocials(): Record<SocialKey, string> {
  const { data } = useQuery(siteContentQuery());
  const out = { ...SOCIALS };
  for (const k of Object.keys(SOCIALS) as SocialKey[]) {
    const v = data?.[k]?.trim();
    if (v) out[k] = v;
  }
  return out;
}
