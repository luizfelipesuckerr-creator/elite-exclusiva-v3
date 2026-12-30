import type { Metadata } from "next";
import { ContactButton } from "@/components/contact-button";
import { Icon } from "@/components/icons";
import { Photo } from "@/components/photo";
import { displayWhatsapp, GENERAL_MESSAGE } from "@/lib/contact";
import { getSettings } from "@/lib/data";
import { INSTAGRAM } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contato", alternates: { canonical: "/contato" },
  description: "Fale com a Elite Exclusiva pelo WhatsApp ou Instagram e tire dúvidas sobre peças, tamanhos e disponibilidade.",
};
const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="grid gap-1 border-t border-line py-5 sm:grid-cols-[9rem_1fr]"><dt className="text-soft">{label}</dt><dd className="whitespace-pre-line text-lg">{children}</dd></div>
);
export default async function Contact() {
  const s = await getSettings();
  return (
    <div className="grid grid-cols-1 lg:min-h-screen lg:grid-cols-2">
      <div className="grid grid-cols-1 content-center gap-8 px-5 pb-16 pt-28 lg:pl-[max(2.5rem,calc((100vw-80rem)/2))] lg:pr-16 lg:pt-40">
        <h1 className="title">Fale com a loja</h1>
        <p className="lead">Pergunte sobre tamanhos, cores e disponibilidade. Quem responde é a equipe da Elite Exclusiva.</p>
        <div className="flex flex-wrap gap-3">
          {s.whatsapp && <ContactButton label="Chamar no WhatsApp" message={GENERAL_MESSAGE} />}
          <a className={`glass-btn glass-btn--auto ${s.whatsapp ? "glass-btn--tertiary" : "glass-btn--primary"}`} href={INSTAGRAM.direct} target="_blank" rel="noopener noreferrer">
            <Icon name="instagram" />Mensagem no Instagram<span className="sr-only"> (abre em nova aba)</span>
          </a>
        </div>
        <dl className="mt-2 border-b border-line">
          {s.whatsapp && <Row label="WhatsApp">{displayWhatsapp(s.whatsapp)}</Row>}
          <Row label="Instagram"><a className="text-gold-light underline underline-offset-4" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">{INSTAGRAM.handle}</a></Row>
          {s.phone && <Row label="Telefone">{s.phone}</Row>}
          {s.email && <Row label="E-mail"><a className="text-gold-light underline underline-offset-4" href={`mailto:${s.email}`}>{s.email}</a></Row>}
          {s.address && <Row label="Endereço">{s.address}</Row>}
          {s.hours && <Row label="Horário">{s.hours}</Row>}
        </dl>
      </div>
      <div className="frame rounded-none! aspect-[4/3] min-w-0 lg:aspect-auto"><Photo path="editorial/vitrine" alt="" sizes="(min-width: 64rem) 50vw, 100vw" position="35% 50%" priority /></div>
    </div>
  );
}
