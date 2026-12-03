export type NavItem = {
  href: string;
  label: string;
  icon: string;
  /** Rutas que mantienen activo este elemento. "/" solo coincide con el listado exacto. */
  activePrefixes: string[];
};

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Candidaturas",
    icon: "▦",
    activePrefixes: ["/", "/candidates/"],
  },
];

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  return item.activePrefixes.some((prefix) =>
    prefix === "/" ? pathname === "/" : pathname.startsWith(prefix),
  );
}

export function getPageTitle(pathname: string): string {
  if (pathname === "/") return "Candidaturas";
  if (pathname.startsWith("/candidates/")) return "Detalle de candidatura";
  return "Talent Pipeline Tracker";
}
