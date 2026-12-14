import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminTitle, Field, ImageUpload, btnGhost, btnPrimary, inputCls } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/emissions")({ component: AdminEmissions });

type Form = { id?: string; name: string; schedule: string; presenter: string; description: string; image_url: string; position: number };
const empty: Form = { name: "", schedule: "", presenter: "", description: "", image_url: "", position: 0 };

function AdminEmissions() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Form | null>(null);
  const { data = [] } = useQuery({ queryKey: ["admin", "emissions"], queryFn: async () => (await supabase.from("emissions").select("*").order("position")).data ?? [] });
  const refresh = () => { void qc.invalidateQueries({ queryKey: ["admin"] }); void qc.invalidateQueries({ queryKey: ["emissions"] }); };
  const save = useMutation({
    mutationFn: async (f: Form) => {
      if (!f.name.trim()) throw new Error("Nom requis");
      const row = { name: f.name.trim().slice(0, 120), schedule: f.schedule.slice(0, 120), presenter: f.presenter.slice(0, 120), description: f.description.slice(0, 2000), image_url: f.image_url || null, position: f.position };
      const res = f.id ? await supabase.from("emissions").update(row).eq("id", f.id) : await supabase.from("emissions").insert(row);
      if (res.error) throw new Error("Enregistrement impossible");
    },
    onSuccess: () => { toast.success("Émission enregistrée"); setForm(null); refresh(); },
    onError: (e) => toast.error(e.message),
  });
  const del = useMutation({ mutationFn: async (id: string) => { await supabase.from("emissions").delete().eq("id", id); }, onSuccess: refresh });

  return (
    <>
      <AdminTitle action={!form && <button type="button" onClick={() => setForm({ ...empty, position: data.length + 1 })} className={btnPrimary}><Plus className="size-4" />Nouvelle émission</button>}>Émissions</AdminTitle>
      {form && (
        <form onSubmit={(e) => { e.preventDefault(); save.mutate(form); }} className="mb-8 max-w-2xl space-y-4 rounded-md bg-card p-5">
          <Field label="Nom"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Horaire"><input value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} placeholder="Chaque soir 20H" className={inputCls} /></Field>
            <Field label="Présentateur"><input value={form.presenter} onChange={(e) => setForm({ ...form, presenter: e.target.value })} className={inputCls} /></Field>
          </div>
          <Field label="Description"><textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} /></Field>
          <Field label="Image"><ImageUpload value={form.image_url} onChange={(u) => setForm({ ...form, image_url: u })} /></Field>
          <div className="flex gap-2"><button disabled={save.isPending} className={btnPrimary}>Enregistrer</button><button type="button" onClick={() => setForm(null)} className={btnGhost}>Annuler</button></div>
        </form>
      )}
      <div className="divide-y divide-border rounded-md bg-card">
        {data.map((e) => (
          <div key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3">
            <div className="min-w-0"><p className="truncate font-semibold text-foreground">{e.name}</p><p className="text-xs text-muted-foreground">{e.schedule} · {e.presenter}</p></div>
            <div className="flex gap-1">
              <button type="button" aria-label="Modifier" onClick={() => setForm({ id: e.id, name: e.name, schedule: e.schedule, presenter: e.presenter, description: e.description, image_url: e.image_url ?? "", position: e.position })} className={btnGhost}><Pencil className="size-4" /></button>
              <button type="button" aria-label="Supprimer" onClick={() => { if (confirm("Supprimer cette émission ?")) del.mutate(e.id); }} className={btnGhost}><Trash2 className="size-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
