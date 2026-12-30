"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { INSTAGRAM } from "@/lib/site";
import { Icon, type IconName } from "./icons";
import { Logo } from "./logo";

const ITEMS: { href: string; label: string; icon: IconName; also?: string }[] = [
  { href: "/", label: "Início", icon: "home" },
  { href: "/colecoes", label: "Coleções", icon: "hanger", also: "/produto" },
  { href: "/promocoes", label: "Promoções", icon: "tag" },
  { href: "/novidades", label: "Novidades", icon: "spark" },
  { href: "/contato", label: "Contato", icon: "chat" },
];

function Items({ icons }: { icons?: boolean }) {
  const path = usePathname();
  return ITEMS.map(({ href, label, icon, also }) => {
    const active = href === "/" ? path === "/" : path.startsWith(href) || Boolean(also && path.startsWith(also));
    return (
      <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`glass-tab-bar__item ${active ? "is-active" : ""}`}>
        {icons && <span className="glass-tab-bar__icon"><Icon name={icon} /></span>}
        <span className="glass-tab-bar__label">{label}</span>
      </Link>
    );
  });
}

export function Nav() {
  return (
    <>
      <header className="nav-top">
        <div className="glass-tab-bar glass-tab-bar--floating">
          <Logo />
          <nav aria-label="Principal" className="flex gap-1"><Items /></nav>
          <a className="glass-pill" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${INSTAGRAM.handle} (abre em nova aba)`}>
            <Icon name="instagram" />
          </a>
        </div>
      </header>
      {/* No celular o topo rola junto com a página; a navegação fica ao alcance do polegar. */}
      <header className="absolute inset-x-0 top-0 z-50 flex items-center justify-between px-5 pt-4 lg:hidden">
        <Logo />
        <a className="glass-pill" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${INSTAGRAM.handle} (abre em nova aba)`}>
          <Icon name="instagram" />
        </a>
      </header>
      <div className="glass-tab-bar-dock">
        <nav aria-label="Principal" className="glass-tab-bar glass-tab-bar--floating"><Items icons /></nav>
      </div>
    </>
  );
}
