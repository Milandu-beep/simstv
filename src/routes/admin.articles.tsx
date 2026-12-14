import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { slugify, type Article } from "@/lib/content";
import { AdminTitle, Field, ImageUpload, btnGhost, btnPrimary, inputCls } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/articles")({ component: AdminArticles });

type Form = { id?: string; title: string; category_id: string; image_url: string; excerpt: string; content: string; status: string; featured: boolean };
const empty: Form = { title: "", category_id: "", image_url: "", excerpt: "", content: "", status: "draft", featured: false };
const schema = z.object({ title: z.string().trim().min(1, "Titre requis").max(200), category_id: z.string().uuid("Catégorie requise"), excerpt: z.string().max(500), content: z.string().max(50000) });

function AdminArticles() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Form | null>(null);
  const { data: articles = [] } = useQuery({
    queryKey: ["admin", "articles"],
    queryFn: async () => {
      const { data, error } = await supabase.from("articles").select("*, categories(name, slug, section)").order("published_at", { ascending: false });
      if (error) throw error;
      return data as Article[];
    },
  });
  const { data: cats = [] } = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("position")).data ?? [],
  });
  const refresh = () => { void qc.invalidateQueries({ queryKey: ["admin"] }); void qc.invalidateQueries({ queryKey: ["articles"] }); void qc.invalidateQueries({ queryKey: ["article"] }); };

  const save = useMutation({
    mutationFn: async (f: Form) => {
      const p = schema.safeParse(f);
      if (!p.success) throw new Error(p.error.issues[0]?.message ?? "Invalide");
      const row = { title: f.title.trim(), category_id: f.category_id, image_url: f.image_url || null, excerpt: f.excerpt, content: f.content, status: f.status, featured: f.featured };
      if (f.featured) await supabase.from("articles").update({ featured: false }).eq("featured", true);
      const res = f.id
        ? await supabase.from("articles").update(row).eq("id", f.id)
        : await supabase.from("articles").insert({ ...row, slug: `${slugify(f.title)}-${Date.now().toString(36)}` });
      if (res.error) throw new Error("Enregistrement impossible");
    },
    onSuccess: () => { toast.success("Article enregistré"); setForm(null); refresh(); },
    onError: (e) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("articles").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { toast.success("Article supprimé"); refresh(); },
  });

  if (form) {
    const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm({ ...form, [k]: v });
    return (
      <>
        <AdminTitle>{form.id ? "Modifier l'article" : "Nouvel article"}</AdminTitle>
        <form onSubmit={(e) => { e.preventDefault(); save.mutate(form); }} className="max-w-3xl space-y-4">
          <Field label="Titre"><input value={form.title} onChange={(e) => set("title", e.target.value)} className={inputCls} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Catégorie">
              <select value={form.category_id} onChange={(e) => set("category_id", e.target.value)} className={inputCls}>
                <option value="">Choisir…</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.section === "culture" ? "Culture · " : "Actu · "}{c.name}</option>)}
              </select>
            </Field>
            <Field label="Statut">
              <select value={form.status} onChange={(e) => set("status", e.target.value)} className={inputCls}>
                <option value="draft">Brouillon</option><option value="published">Publié</option>
              </select>
            </Field>
          </div>
          <Field label="Image"><ImageUpload value={form.image_url} onChange={(u) => set("image_url", u)} /></Field>
          <Field label="Extrait"><textarea rows={2} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} className={inputCls} /></Field>
          <Field label="Texte complet"><textarea rows={12} value={form.content} onChange={(e) => set("content", e.target.value)} className={inputCls} /></Field>
          <label className="flex items-center gap-2 text-sm text-foreground"><input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="accent-primary" /> Article à la Une (page d'accueil)</label>
          <div className="flex gap-2"><button disabled={save.isPending} className={btnPrimary}>Enregistrer</button><button type="button" onClick={() => setForm(null)} className={btnGhost}>Annuler</button></div>
        </form>
      </>
    );
  }

  return (
    <>
      <AdminTitle action={<button type="button" onClick={() => setForm(empty)} className={btnPrimary}><Plus className="size-4" />Nouvel article</button>}>Articles</AdminTitle>
      <div className="divide-y divide-border overflow-hidden rounded-md bg-card">
        {articles.map((a) => (
          <div key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3 sm:grid-cols-[80px_minmax(0,1fr)_auto]">
            <div className="hidden aspect-video overflow-hidden rounded-sm bg-muted sm:block">{a.image_url && <img src={a.image_url} alt="" className="size-full object-cover" />}</div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">{a.title}</p>
              <p className="text-xs text-muted-foreground">
                <span className={a.status === "published" ? "text-primary" : ""}>{a.status === "published" ? "Publié" : "Brouillon"}</span> · {a.categories?.name ?? "—"} · {a.views} vues{a.featured ? " · À la Une" : ""}
              </p>
            </div>
            <div className="flex gap-1">
              <button type="button" aria-label="Modifier" onClick={() => setForm({ id: a.id, title: a.title, category_id: a.category_id ?? "", image_url: a.image_url ?? "", excerpt: a.excerpt, content: a.content, status: a.status, featured: a.featured })} className={btnGhost}><Pencil className="size-4" /></button>
              <button type="button" aria-label="Supprimer" onClick={() => { if (confirm("Supprimer cet article ?")) del.mutate(a.id); }} className={btnGhost}><Trash2 className="size-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
