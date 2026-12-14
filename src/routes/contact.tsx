import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useSocials } from "@/lib/content";
import { PageHeader } from "@/components/site/Cards";
import { SocialIcons } from "@/components/site/Social";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: pageMeta("Contact", "Contactez la rédaction de SIM'S TV à Matadi, Kongo Central.") }),
  component: Contact,
});

const schema = z.object({
  name: z.string().trim().min(1, "Le nom est requis").max(100),
  contact: z.string().trim().min(3, "WhatsApp ou email requis").max(255),
  message: z.string().trim().min(1, "Le message est requis").max(2000),
});

const field = "w-full rounded-md border border-input bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-hidden";

function Contact() {
  const socials = useSocials();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Formulaire invalide"); return; }
    setSending(true);
    const { error } = await supabase.from("messages_contact").insert(parsed.data);
    setSending(false);
    if (error) { toast.error("Envoi impossible, réessayez."); return; }
    form.reset();
    setSent(true);
  }

  return (
    <>
      <PageHeader title="Contact" subtitle="Une info, un reportage à proposer, une question ? Écrivez-nous." />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-[3fr_2fr]">
        {sent ? (
          <div className="rounded-md border-l-4 border-primary bg-card p-8">
            <h2 className="font-display text-2xl font-bold text-foreground">Message envoyé</h2>
            <p className="mt-2 text-muted-foreground">Merci, la rédaction vous répondra rapidement.</p>
            <button type="button" onClick={() => setSent(false)} className="mt-4 text-sm font-semibold text-primary">Envoyer un autre message</button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div><label htmlFor="name" className="mb-1 block text-sm font-semibold text-foreground">Nom</label><input id="name" name="name" maxLength={100} className={field} /></div>
            <div><label htmlFor="contact" className="mb-1 block text-sm font-semibold text-foreground">WhatsApp / Email</label><input id="contact" name="contact" maxLength={255} className={field} /></div>
            <div><label htmlFor="message" className="mb-1 block text-sm font-semibold text-foreground">Message</label><textarea id="message" name="message" rows={6} maxLength={2000} className={field} /></div>
            <button disabled={sending} className="w-full rounded-md bg-primary px-6 py-3 font-bold uppercase text-primary-foreground disabled:opacity-60 md:w-auto">{sending ? "Envoi…" : "Envoyer"}</button>
          </form>
        )}
        <aside className="space-y-5 rounded-md bg-card p-6">
          <p className="flex items-center gap-3 text-foreground"><Mail className="size-5 text-primary" /><a href={`mailto:${socials.email}`}>{socials.email}</a></p>
          {socials.whatsapp && <p className="flex items-center gap-3 text-foreground"><MessageCircle className="size-5 text-primary" />{socials.whatsapp}</p>}
          <p className="flex items-center gap-3 text-foreground"><MapPin className="size-5 text-primary" />Matadi, Kongo Central, RDC</p>
          <SocialIcons />
        </aside>
      </div>
    </>
  );
}
