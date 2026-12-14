import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { youtubeId, youtubeThumb } from "@/lib/youtube";
import { AdminTitle, Field, btnGhost, btnPrimary, inputCls } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/videos")({ component: AdminVideos });

type Form = { id?: string; title: string; youtube_url: string; category: string; duration: string };
const empty: Form = { title: "", youtube_url: "", category: "Reportages", duration: "" };

function AdminVideos() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Form | null>(null);
  const { data = [] } = useQuery({ queryKey: ["admin", "videos"], queryFn: async () => (await supabase.from("videos").select("*").order("created_at", { ascending: false })).data ?? [] });
  const refresh = () => { void qc.invalidateQueries({ queryKey: ["admin"] }); void qc.invalidateQueries({ queryKey: ["videos"] }); };
  const save = useMutation({
    mutationFn: async (f: Form) => {
      if (!f.title.trim()) throw new Error("Titre requis");
      if (!youtubeId(f.youtube_url)) throw new Error("Lien YouTube invalide");
      const row = { title: f.title.trim().slice(0, 200), youtube_url: f.youtube_url.trim(), category: f.category, duration: f.duration.trim().slice(0, 10) };
      const res = f.id ? await supabase.from("videos").update(row).eq("id", f.id) : await supabase.from("videos").insert(row);
      if (res.error) throw new Error("Enregistrement impossible");
    },
    onSuccess: () => { toast.success("Vidéo enregistrée"); setForm(null); refresh(); },
    onError: (e) => toast.error(e.message),
  });
  const del = useMutation({ mutationFn: async (id: string) => { await supabase.from("videos").delete().eq("id", id); }, onSuccess: refresh });

  return (
    <>
      <AdminTitle action={!form && <button type="button" onClick={() => setForm(empty)} className={btnPrimary}><Plus className="size-4" />Nouvelle vidéo</button>}>Vidéos</AdminTitle>
      {form && (
        <form onSubmit={(e) => { e.preventDefault(); save.mutate(form); }} className="mb-8 max-w-2xl space-y-4 rounded-md bg-card p-5">
          <Field label="Titre"><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} /></Field>
          <Field label="Lien YouTube"><input value={form.youtube_url} onChange={(e) => setForm({ ...form, youtube_url: e.target.value })} placeholder="https://www.youtube.com/watch?v=…" className={inputCls} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Catégorie"><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>{["Reportages", "JT 20H", "Interviews"].map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Durée"><input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="12:34" className={inputCls} /></Field>
          </div>
          <div className="flex gap-2"><button disabled={save.isPending} className={btnPrimary}>Enregistrer</button><button type="button" onClick={() => setForm(null)} className={btnGhost}>Annuler</button></div>
        </form>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((v) => (
          <div key={v.id} className="overflow-hidden rounded-md bg-card">
            <img src={youtubeThumb(v.youtube_url)} alt="" className="aspect-video w-full object-cover" />
            <div className="space-y-2 p-3">
              <p className="text-xs font-bold uppercase text-primary">{v.category} · {v.duration}</p>
              <p className="font-semibold text-foreground">{v.title}</p>
              <div className="flex gap-1">
                <button type="button" aria-label="Modifier" onClick={() => setForm({ id: v.id, title: v.title, youtube_url: v.youtube_url, category: v.category, duration: v.duration })} className={btnGhost}><Pencil className="size-4" /></button>
                <button type="button" aria-label="Supprimer" onClick={() => { if (confirm("Supprimer cette vidéo ?")) del.mutate(v.id); }} className={btnGhost}><Trash2 className="size-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
