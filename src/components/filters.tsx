"use client";
import Form from "next/form";
import { SIZES, SORTS } from "@/lib/site";
import { Icon } from "./icons";

type Props = { action: string; q?: string; size?: string; sort?: string; occasion?: string };

export function Filters({ action, q = "", size = "", sort = "recentes", occasion }: Props) {
  const submit = (e: React.ChangeEvent<HTMLSelectElement>) => e.currentTarget.form?.requestSubmit();
  return (
    <Form action={action} role="search" key={`${q}|${size}|${sort}|${occasion}`} className="grid grid-cols-2 gap-3 lg:grid-cols-[1fr_12rem_14rem]">
      {occasion && <input type="hidden" name="ocasiao" value={occasion} />}
      <div className="relative col-span-2 lg:col-span-1">
        <label htmlFor="q" className="sr-only">Buscar por nome ou código</label>
        <input id="q" name="q" type="search" defaultValue={q} maxLength={60} placeholder="Buscar por nome ou código" className="field pr-14!" />
        <button className="absolute inset-y-0 right-0 grid w-13 place-items-center text-gold-light" aria-label="Buscar"><Icon name="search" /></button>
      </div>
      <label>
        <span className="sr-only">Tamanho</span>
        <select name="tamanho" defaultValue={size} onChange={submit} className="field">
          <option value="">Tamanho</option>
          {SIZES.map((s) => <option key={s} value={s}>Tamanho {s}</option>)}
        </select>
      </label>
      <label>
        <span className="sr-only">Ordenar por</span>
        <select name="ordem" defaultValue={sort} onChange={submit} className="field">
          {Object.entries(SORTS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
    </Form>
  );
}
