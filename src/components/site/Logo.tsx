import { Link } from "@tanstack/react-router";

export function Logo({ className = "h-10" }: { className?: string }) {
  return (
    <Link to="/" aria-label="SIM'S TV – Accueil" className="inline-flex shrink-0 items-center">
      <img src="/logo-simstv.png" alt="SIM'S TV" className={`w-auto ${className}`} />
    </Link>
  );
}
