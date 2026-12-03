"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV_ITEMS, getPageTitle, isNavItemActive } from "./navigation";

export function AppHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-ink/10 bg-white/80 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3 px-5 py-4 sm:px-8 lg:px-10">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-ink/15 bg-white text-lg lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            ☰
          </button>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-teal-dark">
              People &amp; Talent
            </p>
            <p className="truncate font-display text-lg font-bold">{getPageTitle(pathname)}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden items-center rounded-full border border-teal/20 bg-mist px-3 py-2 text-xs font-bold text-teal-dark sm:inline-flex">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-teal" aria-hidden="true" />
            Demo · Datos de ejemplo
          </span>
          <div
            className="grid h-10 w-10 place-items-center rounded-full bg-ink font-display text-sm font-bold text-gold"
            role="img"
            aria-label="Equipo de People & Talent de TrackFlow"
          >
            PT
          </div>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-menu"
          className="border-t border-ink/10 bg-white px-5 py-4 lg:hidden"
          aria-label="Navegación móvil"
        >
          <div className="grid gap-2 text-sm font-semibold">
            {NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item, pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-lg px-3 py-2 ${active ? "bg-gold" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
