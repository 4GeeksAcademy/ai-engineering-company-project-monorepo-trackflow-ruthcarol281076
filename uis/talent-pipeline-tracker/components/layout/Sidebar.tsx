"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { NAV_ITEMS, isNavItemActive } from "./navigation";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-ink/10 bg-white/85 px-5 py-6 lg:flex"
      aria-label="Navegación de Talent Pipeline Tracker"
    >
      <Logo />

      <div className="mt-12 px-3 text-[11px] font-bold uppercase tracking-[.18em] text-ink/45">
        Workspace
      </div>
      <nav className="mt-3 space-y-2 text-sm font-semibold">
        {NAV_ITEMS.map((item) => {
          const active = isNavItemActive(item, pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-mist/80 hover:text-teal-dark ${
                active
                  ? "bg-gold text-ink shadow-[4px_4px_0_rgba(43,168,162,.35)]"
                  : "text-ink/65"
              }`}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl border border-teal/20 bg-mist p-4">
        <p className="text-xs font-bold uppercase tracking-[.14em] text-teal-dark">
          TrackFlow People &amp; Talent
        </p>
        <p className="mt-3 text-sm font-semibold leading-6">
          Seguimiento de la campaña de selección activa.
        </p>
        <div className="mt-4 flex items-center gap-2 text-xs font-bold text-teal-dark">
          <span className="status-dot" aria-hidden="true" />
          Entorno demo activo
        </div>
      </div>
    </aside>
  );
}
