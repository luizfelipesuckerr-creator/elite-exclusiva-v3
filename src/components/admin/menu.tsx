"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "../icons";

const ITEMS: [string, string, IconName, boolean?][] = [
  ["/admin", "Início", "home"], ["/admin/promocoes", "Promoções", "tag"], ["/admin/produtos", "Peças", "hanger"],
  ["/admin/campanhas", "Campanhas", "calendar", true], ["/admin/aparencia", "Fotos do site", "image", true], ["/admin/loja", "Dados da loja", "settings", true],
];
export function Menu({ owner }: { owner: boolean }) {
  const path = usePathname();
  return (
    <nav aria-label="Painel" className={`menu grid gap-1 lg:grid-cols-1 ${owner ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-3"}`}>
      {ITEMS.filter((i) => owner || !i[3]).map(([href, label, icon]) => (
        <Link key={href} href={href} aria-current={(href === "/admin" ? path === href : path.startsWith(href)) ? "page" : undefined}><Icon name={icon} />{label}</Link>
      ))}
    </nav>
  );
}
