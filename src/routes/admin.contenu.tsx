import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { siteContentQuery } from "@/lib/content";
import { AdminTitle, Field, btnPrimary, inputCls } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/contenu")({ component: AdminContent });

const KEYS = [["histoire", "Histoire"], ["mission", "Mission"], ["vision", "Vision"], ["equipe", "Équipe / Rédaction"]] as const;
const LINK_KEYS = [
  ["facebook", "Page Facebook (lien complet)"],
  ["tiktok", "Compte TikTok (lien complet)"],
  ["youtube", "Chaîne YouTube (lien complet)"],
  ["instagram", "Compte Instagram (lien complet)"],
  ["email", "E-mail de contact"],
  ["whatsapp", "Numéro WhatsApp"],
] as const;
const ALL_KEYS = [...KEYS, ...LINK_KEYS];

function AdminContent() {
  const qc = useQueryClient();
  const { data } = useQuery(siteContentQuery());
  const [vals, setVals] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (data) setVals(data); }, [data]);

  async function save() {
    setBusy(true);
    const rows = ALL_KEYS.map(([k]) => ({ key: k, value: (vals[k] ?? "").slice(0, 10000), updated_at: new Date().toISOString() }));
    const { error } = await supabase.from("site_content").upsert(rows);
    setBusy(false);
    if (error) { toast.error("Enregistrement impossible"); return; }
    toast.success("Contenu mis à jour");
    void qc.invalidateQueries({ queryKey: ["site_content"] });
  }

  return (
    <>
      <AdminTitle>Contenu du site</AdminTitle>
      <div className="max-w-3xl space-y-4">
        {KEYS.map(([k, l]) => (
          <Field key={k} label={l}><textarea rows={k === "histoire" ? 6 : 3} value={vals[k] ?? ""} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} className={inputCls} /></Field>
        ))}
        <h2 className="pt-4 font-display text-xl font-bold uppercase text-foreground">Réseaux sociaux et contact</h2>
        <p className="text-sm text-muted-foreground">Laissez un champ vide pour masquer l'icône correspondante sur le site.</p>
        {LINK_KEYS.map(([k, l]) => (
          <Field key={k} label={l}><input type={k === "email" ? "email" : k === "whatsapp" ? "tel" : "url"} value={vals[k] ?? ""} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} placeholder={k === "email" || k === "whatsapp" ? "" : "https://"} className={inputCls} /></Field>
        ))}
        <button type="button" disabled={busy} onClick={() => void save()} className={btnPrimary}>Enregistrer</button>
      </div>
    </>
  );
}
