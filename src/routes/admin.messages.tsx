import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { fmtDate } from "@/components/site/Cards";
import { AdminTitle, btnGhost } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/messages")({ component: AdminMessages });

function AdminMessages() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["admin", "messages"], queryFn: async () => (await supabase.from("messages_contact").select("*").order("created_at", { ascending: false })).data ?? [] });
  const refresh = () => void qc.invalidateQueries({ queryKey: ["admin", "messages"] });
  const markRead = useMutation({ mutationFn: async (id: string) => { await supabase.from("messages_contact").update({ is_read: true }).eq("id", id); }, onSuccess: refresh });
  const del = useMutation({ mutationFn: async (id: string) => { await supabase.from("messages_contact").delete().eq("id", id); }, onSuccess: refresh });
  return (
    <>
      <AdminTitle>Messages <span className="text-base text-primary">({data.filter((m) => !m.is_read).length} non lus)</span></AdminTitle>
      {data.length === 0 && <p className="text-muted-foreground">Aucun message pour le moment.</p>}
      <div className="space-y-3">
        {data.map((m) => (
          <div key={m.id} className={`rounded-md bg-card p-4 ${m.is_read ? "opacity-60" : "border-l-4 border-primary"}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-foreground">{m.name} <span className="font-normal text-muted-foreground">· {m.contact}</span></p>
              <p className="text-xs text-muted-foreground">{fmtDate(m.created_at)}</p>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm text-foreground">{m.message}</p>
            <div className="mt-3 flex gap-2">
              {!m.is_read && <button type="button" onClick={() => markRead.mutate(m.id)} className={btnGhost}><Check className="size-4" />Marquer lu</button>}
              <button type="button" onClick={() => { if (confirm("Supprimer ce message ?")) del.mutate(m.id); }} className={btnGhost}><Trash2 className="size-4" />Supprimer</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
