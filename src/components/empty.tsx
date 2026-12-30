import { GENERAL_MESSAGE } from "@/lib/contact";
import { INSTAGRAM } from "@/lib/site";
import { ContactButton } from "./contact-button";

export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="grid justify-items-start gap-5 border-t border-line py-14">
      <h2 className="text-3xl md:text-4xl">{title}</h2>
      <p className="lead">{text}</p>
      <div className="flex flex-wrap gap-3">
        <a className="btn-line" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">Ver peças no Instagram</a>
        <ContactButton variant="line" label="Falar com a loja" message={GENERAL_MESSAGE} />
      </div>
    </div>
  );
}
