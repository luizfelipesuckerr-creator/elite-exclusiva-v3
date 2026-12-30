import Link from "next/link";
import { contactLink, displayWhatsapp, GENERAL_MESSAGE } from "@/lib/contact";
import { getCategories, getSettings } from "@/lib/data";
import { dateInput } from "@/lib/format";
import { INSTAGRAM } from "@/lib/site";
import { Icon } from "./icons";
import { Logo } from "./logo";

const link = "inline-flex min-h-11 items-center gap-2.5 text-[#dcdcdc] hover:text-gold-light transition-colors";

export async function Footer() {
  const [s, categories] = await Promise.all([getSettings(), getCategories()]);
  return (
    <footer className="border-t border-line bg-ink-2 pb-32 pt-16 lg:pb-10">
      <div className="wrap grid gap-12 md:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
        <div className="grid content-start gap-5">
          <Logo large />
          <p className="max-w-xs text-[#cfcfcf]">Moda feminina escolhida peça por peça, para mulheres que gostam de se vestir bem em todas as ocasiões.</p>
        </div>
        <nav aria-label="Coleções">
          <h2 className="mb-2 font-sans text-base font-semibold tracking-normal text-gold-light">Coleções</h2>
          <ul>{categories.map((c) => <li key={c.id}><Link className={link} href={`/colecoes/${c.slug}`}>{c.name}</Link></li>)}
            <li><Link className={link} href="/colecoes">Ver tudo</Link></li></ul>
        </nav>
        <nav aria-label="Páginas">
          <h2 className="mb-2 font-sans text-base font-semibold tracking-normal text-gold-light">Navegação</h2>
          <ul>
            <li><Link className={link} href="/">Início</Link></li>
            <li><Link className={link} href="/promocoes">Promoções</Link></li>
            <li><Link className={link} href="/novidades">Novidades</Link></li>
            <li><Link className={link} href="/contato">Contato</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-2 font-sans text-base font-semibold tracking-normal text-gold-light">Atendimento</h2>
          <ul>
            {s.whatsapp && <li><a className={link} href={contactLink(s, GENERAL_MESSAGE).href} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" /><span className="sr-only">WhatsApp </span>{displayWhatsapp(s.whatsapp)}</a></li>}
            <li><a className={link} href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer"><Icon name="instagram" /><span className="sr-only">Instagram </span>{INSTAGRAM.handle}</a></li>
            {s.phone && <li><a className={link} href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}>{s.phone}</a></li>}
            {s.email && <li><a className={link} href={`mailto:${s.email}`}>{s.email}</a></li>}
          </ul>
          {s.address && <p className="mt-3 whitespace-pre-line text-[#cfcfcf]">{s.address}</p>}
          {s.hours && <p className="mt-3 whitespace-pre-line text-[#cfcfcf]">{s.hours}</p>}
        </div>
      </div>
      <p className="wrap mt-14 border-t border-line pt-6 text-[0.9375rem] text-soft">© {dateInput(new Date()).slice(0, 4)} Elite Exclusiva. Todos os direitos reservados.</p>
    </footer>
  );
}
