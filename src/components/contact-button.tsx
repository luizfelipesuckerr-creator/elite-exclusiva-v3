import { contactLink } from "@/lib/contact";
import { getSettings } from "@/lib/data";
import { Icon } from "./icons";

type Props = { message: string; label: string; about?: string; variant?: "gold" | "glass" | "line"; className?: string };
const STYLE = {
  gold: "glass-btn glass-btn--primary glass-btn--auto",
  glass: "glass-btn glass-btn--tertiary glass-btn--auto",
  line: "btn-line",
};

export async function ContactButton({ message, label, about, variant = "gold", className = "" }: Props) {
  const { href, channel } = contactLink(await getSettings(), message);
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${STYLE[variant]} ${className}`}>
      <Icon name={channel} />
      <span>{label}</span>
      <span className="sr-only">{about ? `: ${about}` : ""} (abre o {channel === "whatsapp" ? "WhatsApp" : "Instagram"})</span>
    </a>
  );
}
