import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Check, ExternalLink, Pencil, RotateCcw, Trash2, Upload, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { siteContentQuery, type SocialKey } from "@/lib/content";
import { AdminTitle, btnGhost, btnPrimary, inputCls } from "@/components/admin/ui";
import { CONTACT_FIELDS, NETWORKS } from "@/components/site/Social";
import { DEFAULT_LOGO_DARK_BG, DEFAULT_LOGO_LIGHT_BG } from "@/components/site/Logo";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/coordonnees")({ component: AdminCoordonnees });

const card = "rounded-xl border border-border bg-card p-5 md:p-6";

function useSaveKey() {
  const qc = useQueryClient();
  return async (key: SocialKey, value: string) => {
    const { error } = await supabase
      .from("site_content")
      .upsert({ key, value: value.trim().slice(0, 1000), updated_at: new Date().toISOString() });
    if (error) { toast.error("Enregistrement impossible"); return false; }
    await qc.invalidateQueries({ queryKey: ["site_content"] });
    return true;
  };
}

function isValidUrl(v: string) {
  try { const u = new URL(v); return u.protocol === "https:" || u.protocol === "http:"; } catch { return false; }
}

function ContactRow({ field, value }: { field: (typeof CONTACT_FIELDS)[number]; value: string }) {
  const save = useSaveKey();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [busy, setBusy] = useState(false);
  const { Icon, label, key, type, placeholder } = field;

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    const ok = await save(key, draft);
    setBusy(false);
    if (ok) { setEditing(false); toast.success(`${label} mis à jour`); }
  }

  return (
    <li className="flex items-center gap-4 border-b border-border py-4 last:border-b-0">
      <Icon className="size-5 shrink-0 text-muted-foreground" />
      {editing ? (
        <form onSubmit={(e) => void submit(e)} className="flex flex-1 flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">{label}</p>
            <input autoFocus type={type} value={draft} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)} className={inputCls} />
          </div>
          <button type="submit" disabled={busy} className={btnPrimary} aria-label="Enregistrer"><Check className="size-4" /></button>
          <button type="button" onClick={() => { setDraft(value); setEditing(false); }} className={btnGhost} aria-label="Annuler"><X className="size-4" /></button>
        </form>
      ) : (
        <>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className={`truncate text-base ${value ? "text-foreground" : "italic text-muted-foreground"}`}>{value || "Non renseigné"}</p>
          </div>
          <button type="button" onClick={() => { setDraft(value); setEditing(true); }} className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label={`Modifier ${label}`}>
            <Pencil className="size-4" />
          </button>
        </>
      )}
    </li>
  );
}

function NetworkDialog({ net, value, onClose }: { net: (typeof NETWORKS)[number]; value: string; onClose: () => void }) {
  const save = useSaveKey();
  const [draft, setDraft] = useState(value);
  const [busy, setBusy] = useState(false);

  async function commit(v: string) {
    if (v && !isValidUrl(v.trim())) { toast.error("Collez un lien complet qui commence par https://"); return; }
    setBusy(true);
    const ok = await save(net.key, v);
    setBusy(false);
    if (ok) { toast.success(v ? `${net.name} activé` : `${net.name} retiré`); onClose(); }
  }

  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><net.Icon className="size-5" style={{ color: net.color }} />{net.name}</DialogTitle>
          <DialogDescription>Collez le lien complet de la page. L'icône apparaît aussitôt sur le site.</DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => { e.preventDefault(); void commit(draft); }} className="space-y-4">
          <input autoFocus type="url" value={draft} placeholder={net.placeholder} onChange={(e) => setDraft(e.target.value)} className={inputCls} />
          <DialogFooter className="gap-2 sm:justify-between">
            {value ? (
              <button type="button" disabled={busy} onClick={() => void commit("")} className={`${btnGhost} text-destructive`}><Trash2 className="size-4" />Retirer</button>
            ) : <span />}
            <div className="flex gap-2">
              {value && <a href={value} target="_blank" rel="noreferrer" className={btnGhost}><ExternalLink className="size-4" />Ouvrir</a>}
              <button type="submit" disabled={busy} className={btnPrimary}>Enregistrer</button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function LogoSlot({ k, title, hint, dark, value, fallback }: { k: SocialKey | "logo_dark_bg" | "logo_light_bg"; title: string; hint: string; dark: boolean; value: string; fallback: string }) {
  const save = useSaveKey();
  const [busy, setBusy] = useState(false);

  async function onFile(f: File | undefined) {
    if (!f) return;
    if (!/^image\/(png|svg\+xml|webp|jpeg)$/.test(f.type)) { toast.error("Format accepté : PNG, SVG, WebP ou JPG"); return; }
    if (f.size > 2 * 1024 * 1024) { toast.error("Logo trop lourd (2 Mo max)"); return; }
    setBusy(true);
    const path = `logo/${k}-${Date.now()}.${f.name.split(".").pop()?.toLowerCase() || "png"}`;
    const up = await supabase.storage.from("media").upload(path, f, { contentType: f.type, cacheControl: "31536000" });
    if (up.error) { setBusy(false); toast.error("Échec de l'envoi"); return; }
    const { data } = supabase.storage.from("media").getPublicUrl(path);
    const ok = await save(k as SocialKey, data.publicUrl);
    setBusy(false);
    if (ok) toast.success("Logo mis à jour sur le site");
  }

  async function reset() {
    setBusy(true);
    const ok = await save(k as SocialKey, "");
    setBusy(false);
    if (ok) toast.success("Logo d'origine rétabli");
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="font-semibold text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      <div className={`grid h-32 place-items-center rounded-lg border border-border p-4 ${dark ? "bg-[#0A0A0A]" : "bg-white"}`}>
        <img src={value || fallback} alt="" className="max-h-20 max-w-full object-contain" />
      </div>
      <div className="flex flex-wrap gap-2">
        <label className={`${btnPrimary} cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
          <Upload className="size-4" />{busy ? "Envoi…" : "Envoyer un logo"}
          <input type="file" accept="image/png,image/svg+xml,image/webp,image/jpeg" className="sr-only" disabled={busy} onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {value && <button type="button" disabled={busy} onClick={() => void reset()} className={btnGhost}><RotateCcw className="size-4" />Logo d'origine</button>}
      </div>
    </div>
  );
}

function AdminCoordonnees() {
  const { data, isLoading } = useQuery(siteContentQuery());
  const [open, setOpen] = useState<SocialKey | null>(null);
  if (isLoading) return <p className="text-muted-foreground">Chargement…</p>;
  const vals = data ?? {};
  const active = NETWORKS.filter((n) => vals[n.key]).length;
  const openNet = NETWORKS.find((n) => n.key === open);

  return (
    <>
      <AdminTitle action={<a href="/contact" target="_blank" rel="noreferrer" className={btnGhost}><ExternalLink className="size-4" />Voir sur le site</a>}>Identité & coordonnées</AdminTitle>
      <div className="max-w-5xl space-y-6">
        <section className={card}>
          <h2 className="font-display text-xl font-bold text-foreground">Logo du site</h2>
          <p className="text-sm text-muted-foreground">Affiché dans l'en-tête, le pied de page et l'admin. Préférez un PNG ou SVG à fond transparent, 2 Mo maximum.</p>
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <LogoSlot k="logo_dark_bg" title="Logo pour le mode sombre" hint="Version claire (texte blanc), posée sur fond noir." dark value={vals["logo_dark_bg"] ?? ""} fallback={DEFAULT_LOGO_DARK_BG} />
            <LogoSlot k="logo_light_bg" title="Logo pour le mode clair" hint="Version foncée (texte noir), posée sur fond blanc. Facultatif." dark={false} value={vals["logo_light_bg"] ?? ""} fallback={vals["logo_dark_bg"] || DEFAULT_LOGO_LIGHT_BG} />
          </div>
        </section>

        <section className={card}>
          <h2 className="font-display text-xl font-bold text-foreground">Coordonnées</h2>
          <p className="text-sm text-muted-foreground">Affichées sur la page Contact et en bas de chaque page. Un champ vide n'est pas affiché.</p>
          <ul className="mt-2">
            {CONTACT_FIELDS.map((f) => <ContactRow key={f.key} field={f} value={vals[f.key] ?? ""} />)}
          </ul>
        </section>

        <section className={card}>
          <h2 className="font-display text-xl font-bold text-foreground">Réseaux sociaux</h2>
          <p className="text-sm text-muted-foreground">{active} réseau(x) affiché(s) sur le site. Ajoutez un lien : l'icône s'active aussitôt sur le site.</p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {NETWORKS.map((n) => {
              const on = Boolean(vals[n.key]);
              return (
                <button key={n.key} type="button" onClick={() => setOpen(n.key)}
                  className={`relative flex items-center gap-3 rounded-xl border p-3 text-left transition-colors hover:border-primary ${on ? "border-border bg-background" : "border-border/60 bg-background/40"}`}>
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg" style={{ backgroundColor: on ? `color-mix(in oklch, ${n.color} 14%, transparent)` : "transparent" }}>
                    <n.Icon className="size-6" style={{ color: on ? n.color : undefined }} />
                  </span>
                  <span className="min-w-0">
                    <span className={`block truncate font-semibold ${on ? "text-foreground" : "text-muted-foreground"}`}>{n.name}</span>
                    <span className={`block text-sm ${on ? "font-semibold text-green-500" : "text-muted-foreground"}`}>{on ? "Actif" : "Ajouter le lien"}</span>
                  </span>
                  {on && <span className="absolute right-2 top-2 size-2.5 rounded-full bg-primary" aria-hidden />}
                </button>
              );
            })}
          </div>
        </section>
      </div>
      {openNet && <NetworkDialog key={openNet.key} net={openNet} value={vals[openNet.key] ?? ""} onClose={() => setOpen(null)} />}
    </>
  );
}
