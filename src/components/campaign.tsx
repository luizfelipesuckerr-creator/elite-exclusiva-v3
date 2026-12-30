import Link from "next/link";
import { occasionName } from "@/lib/site";
import type { Campaign } from "@/lib/types";
import { Icon } from "./icons";
import { Photo } from "./photo";

/** Coleção sazonal. Entra e sai da página sozinha, conforme as datas definidas no painel. */
export function CampaignSection({ campaign: c }: { campaign: Campaign }) {
  return (
    <section className="bg-ink-2" aria-labelledby="campanha">
      <div className="grid lg:grid-cols-[1.05fr_1fr]">
        <div className="frame rounded-none! aspect-[4/5] lg:aspect-auto lg:min-h-[52rem]">
          <Photo path={c.image} alt="" sizes="(min-width: 64rem) 52vw, 100vw" position="50% 30%" />
        </div>
        <div className="grid content-center gap-8 px-5 py-16 lg:px-[clamp(3rem,6vw,7rem)] lg:py-24">
          <div className="grid gap-5">
            <p className="font-medium text-gold-light">{c.label}</p>
            <h2 id="campanha" className="text-[clamp(2.75rem,6.2vw,5.25rem)]">{c.title}</h2>
            {c.description && <p className="lead">{c.description}</p>}
          </div>
          <ul className="border-t border-line">
            {c.occasions.filter(occasionName).map((o) => (
              <li key={o} className="border-b border-line">
                <Link href={`/colecoes?ocasiao=${o}`} className="group flex min-h-18 items-center justify-between gap-4 py-3 transition-[padding,color] duration-500 hover:pl-3 hover:text-gold-light">
                  <span className="font-display text-[1.75rem] leading-tight">{occasionName(o)}</span>
                  <Icon name="arrow" className="text-gold" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
