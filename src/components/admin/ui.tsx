import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-hidden";
export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block space-y-1"><span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>{children}</label>;
}

export function AdminTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-3xl font-bold uppercase text-foreground">{children}</h1>{action}</div>;
}

/** Uploads an image to private storage and returns a long-lived signed URL. */
export function ImageUpload({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  async function onFile(f: File | undefined) {
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) { toast.error("Image trop lourde (10 Mo max)"); return; }
    setBusy(true);
    const path = `${Date.now()}-${f.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    const up = await supabase.storage.from("media").upload(path, f, { contentType: f.type });
    if (up.error) { setBusy(false); { toast.error("Échec de l'envoi"); return; } }
    const { data, error } = await supabase.storage.from("media").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
    setBusy(false);
    if (error) { toast.error("Lien d'image indisponible"); return; }
    onChange(data.signedUrl);
  }
  return (
    <div className="space-y-2">
      {value && <img src={value} alt="" className="aspect-video w-48 rounded-md object-cover" />}
      <input type="file" accept="image/*" disabled={busy} onChange={(e) => void onFile(e.target.files?.[0])} className="block text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:font-bold file:text-primary-foreground" />
      {busy && <p className="text-xs text-muted-foreground">Envoi en cours…</p>}
    </div>
  );
}
