import Link from "next/link";
import type { Status } from "@/lib/format";
import { Icon } from "../icons";

export const Title = ({ children, action }: { children: React.ReactNode; action?: { href: string; label: string } }) => (
  <div className="flex flex-wrap items-center justify-between gap-4">
    <h1>{children}</h1>
    {action && <Link className="botao botao-forte" href={action.href}><Icon name="plus" />{action.label}</Link>}
  </div>
);
const NAMES: Record<Status, string> = { ativa: "No ar", agendada: "Agendada", encerrada: "Encerrada", desativada: "Desligada" };
export const StatusTag = ({ status }: { status: Status }) => <span className={`situacao situacao-${status}`}>{NAMES[status]}</span>;
export const Notice = ({ children }: { children: React.ReactNode }) => (
  <p role="status" className="rounded-lg border border-[#a9cfb3] bg-[#ecf7ef] px-4 py-3 font-semibold text-[#17602b]">{children}</p>
);
export type Query = Promise<Record<string, string | string[] | undefined>>;
