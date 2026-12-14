import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { FileText, Film, LayoutDashboard, LogOut, Mail, PenSquare, Tv } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { Logo } from "@/components/site/Logo";
import { btnPrimary, inputCls } from "@/components/admin/ui";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({ meta: [{ title: "Admin | SIM'S TV" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

const LINKS = [
  { to: "/admin", label: "Tableau de bord", Icon: LayoutDashboard },
  { to: "/admin/articles", label: "Articles", Icon: FileText },
  { to: "/admin/videos", label: "Vidéos", Icon: Film },
  { to: "/admin/emissions", label: "Émissions", Icon: Tv },
  { to: "/admin/messages", label: "Messages", Icon: Mail },
  { to: "/admin/contenu", label: "Contenu", Icon: PenSquare },
] as const;

function Login() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    setBusy(true);
    const res = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
    setBusy(false);
    if (res.error) { toast.error(mode === "in" ? "Email ou mot de passe incorrect" : res.error.message); return; }
    if (mode === "up" && !res.data.session) toast.success("Compte créé. Confirmez votre email puis connectez-vous.");
  }
  return (
    <div className="grid min-h-screen place-items-center bg-background px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-md border-t-4 border-primary bg-card p-8">
        <Logo className="h-12" />
        <h1 className="font-display text-2xl font-bold uppercase text-foreground">{mode === "in" ? "Connexion admin" : "Créer un compte"}</h1>
        <input name="email" type="email" required placeholder="Email" aria-label="Email" className={inputCls} />
        <input name="password" type="password" required minLength={8} placeholder="Mot de passe" aria-label="Mot de passe" className={inputCls} />
        <button disabled={busy} className={`${btnPrimary} w-full`}>{mode === "in" ? "Se connecter" : "Créer le compte"}</button>
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="w-full text-center text-xs text-muted-foreground hover:text-foreground">
          {mode === "in" ? "Première installation ? Créer le compte admin" : "J'ai déjà un compte"}
        </button>
      </form>
    </div>
  );
}

function AdminLayout() {
  const { session, isAdmin, loading } = useAdminAuth();
  if (loading) return <div className="grid min-h-screen place-items-center text-muted-foreground">Chargement…</div>;
  if (!session) return <Login />;
  if (!isAdmin)
    return (
      <div className="grid min-h-screen place-items-center px-4 text-center">
        <div><p className="text-foreground">Ce compte n'a pas l'accès administrateur.</p>
          <button type="button" onClick={() => void supabase.auth.signOut()} className="mt-4 text-primary">Se déconnecter</button></div>
      </div>
    );
  return (
    <div className="min-h-screen bg-background md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="border-b border-border bg-header md:min-h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between p-4"><Logo className="h-9" /><span className="text-xs font-bold uppercase text-primary">Admin</span></div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:overflow-visible">
          {LINKS.map(({ to, label, Icon }) => (
            <Link key={to} to={to} activeOptions={{ exact: to === "/admin" }} className="flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground">
              <Icon className="size-4" />{label}
            </Link>
          ))}
          <button type="button" onClick={() => void supabase.auth.signOut()} className="flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground"><LogOut className="size-4" />Déconnexion</button>
        </nav>
      </aside>
      <div className="p-4 md:p-8"><Outlet /></div>
    </div>
  );
}
