export interface NavItem {
  label: string;
  href: string;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: "Finder", href: "/finder" },
  { label: "Catalog", href: "/catalog" },
  { label: "Best", href: "/best/starter-picks" },
  { label: "Compare", href: "/compare/starter-comparison" },
  { label: "Guides", href: "/guides/getting-started" },
];
