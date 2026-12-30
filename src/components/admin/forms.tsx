"use client";
import Link from "next/link";
import { useState } from "react";
import { saveCampaign, saveCategory, saveHero, saveProduct, savePromotion, saveStore } from "@/lib/actions/content";
import { displayWhatsapp } from "@/lib/contact";
import { dateInput, discount, parsePrice, priceInput } from "@/lib/format";
import { OCCASIONS, SIZES } from "@/lib/site";
import type { Campaign, Category, Product, Promotion, Settings } from "@/lib/types";
import { Check, Field, Message, Options, useForm } from "./fields";
import { PhotoField } from "./photo-field";

const Box = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="caixa grid gap-5"><h2>{title}</h2>{children}</section>
);
const Footer = ({ pending, busy, label, back }: { pending: boolean; busy?: boolean; label: string; back?: string }) => (
  <div className="flex flex-wrap gap-3">
    <button className="botao botao-forte min-w-48" disabled={pending || busy}>{pending ? "Salvando…" : busy ? "Enviando foto…" : label}</button>
    {back && <Link className="botao" href={back}>Cancelar</Link>}
  </div>
);
const occasionOptions = OCCASIONS.map((o) => ({ value: o.slug, label: o.name }));
type ProductOption = Pick<Product, "id" | "name" | "code" | "price_cents" | "category_id">;

export function PromotionForm({ promotion: p, categories, products, today }: { promotion?: Promotion; categories: Category[]; products: ProductOption[]; today: string }) {
  const { state, pending, form } = useForm(savePromotion);
  const [busy, setBusy] = useState(false);
  const [original, setOriginal] = useState(priceInput(p?.original_price_cents));
  const [promo, setPromo] = useState(priceInput(p?.promo_price_cents));
  const [category, setCategory] = useState(p?.category_id ?? "");
  const f = state.fields ?? {};
  const [o, v] = [parsePrice(original), parsePrice(promo)];

  const pick = (id: string) => {
    const product = products.find((x) => x.id === id);
    if (!product) return;
    setOriginal(priceInput(product.price_cents));
    setCategory(product.category_id);
  };
  return (
    <form {...form} className="grid gap-5">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Box title="1. O que está em promoção">
        <Field name="name" label="Nome da promoção" defaultValue={p?.name} maxLength={90} error={f.name} />
        <Field name="description" label="Descrição" multiline defaultValue={p?.description} maxLength={600} hint="Conte o que está incluído, tamanhos ou condições." error={f.description} />
        <PhotoField name="image" label="Fotografia" value={p ? [p.image] : []} error={f.image} onUploading={setBusy} hint="Fotos em pé, com a peça inteira aparecendo, ficam melhores." />
      </Box>
      <Box title="2. Preço">
        <Field name="product_id" label="É de uma peça da vitrine?" defaultValue={p?.product_id ?? ""} onChange={pick} error={f.product_id}
          hint="Se escolher uma peça, o preço dela muda no site inteiro enquanto a promoção valer."
          options={[{ value: "", label: "Não, é uma promoção geral" }, ...products.map((x) => ({ value: x.id, label: `${x.name} (${x.code})` }))]} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="original_price_cents" label="Preço original" inputMode="decimal" placeholder="0,00" value={original} onChange={setOriginal} error={f.original_price_cents} />
          <Field name="promo_price_cents" label="Preço promocional" inputMode="decimal" placeholder="0,00" value={promo} onChange={setPromo} error={f.promo_price_cents} />
        </div>
        <p className="dica" aria-live="polite">
          {o && v && v < o ? <strong className="text-[#17602b]">Desconto de {discount(o, v)}%</strong> : "Para uma promoção sem preço único, deixe os dois campos vazios."}
        </p>
        <Field name="category_id" label="Categoria" value={category} onChange={setCategory} error={f.category_id}
          options={[{ value: "", label: "Todas as categorias" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
      </Box>
      <Box title="3. Quando vale">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="start" label="Primeiro dia" type="date" defaultValue={p ? dateInput(p.starts_at) : today} error={f.start} />
          <Field name="end" label="Último dia" type="date" defaultValue={p ? dateInput(p.ends_at) : ""} error={f.end} />
        </div>
        <p className="dica">Começa à meia-noite do primeiro dia e sai do site sozinha no fim do último dia.</p>
        <Check name="active" label="Promoção ligada" hint="Desmarque para guardar sem mostrar no site." defaultChecked={p?.active ?? true} />
        <Check name="is_main" label="Usar como destaque principal" hint="Aparece grande na página inicial e em Ofertas especiais. Só uma por vez." defaultChecked={p?.is_main} />
      </Box>
      <Message state={state} />
      <Footer pending={pending} busy={busy} label="Salvar promoção" back="/admin/promocoes" />
    </form>
  );
}

export function ProductForm({ product: p, categories }: { product?: Product; categories: Category[] }) {
  const { state, pending, form } = useForm(saveProduct);
  const [busy, setBusy] = useState(false);
  const f = state.fields ?? {};
  return (
    <form {...form} className="grid gap-5">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Box title="1. Fotos">
        <PhotoField name="images" label="Fotos da peça" max={8} value={p?.images} error={f.images} onUploading={setBusy} hint="Até 8 fotos. A primeira é a que aparece na vitrine." />
      </Box>
      <Box title="2. Sobre a peça">
        <Field name="name" label="Nome" defaultValue={p?.name} maxLength={90} error={f.name} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="category_id" label="Categoria" defaultValue={p?.category_id ?? ""} error={f.category_id} options={[{ value: "", label: "Escolha" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
          <Field name="price_cents" label="Preço" inputMode="decimal" placeholder="0,00" defaultValue={priceInput(p?.price_cents)} error={f.price_cents} />
        </div>
        <Field name="description" label="Descrição" multiline defaultValue={p?.description} maxLength={2000} hint="Tecido, caimento, medidas e cuidados ajudam a cliente a decidir." error={f.description} />
        <Field name="code" label="Código (opcional)" defaultValue={p?.code} maxLength={30} hint="Deixe vazio para o site criar um código." error={f.code} />
      </Box>
      <Box title="3. Tamanhos e cores">
        <Options name="sizes" label="Tamanhos disponíveis" options={SIZES.map((s) => ({ value: s, label: s }))} selected={p?.sizes ?? []} />
        <Field name="colors" label="Cores" defaultValue={p?.colors.join(", ")} hint="Separe com vírgula: preto, vermelho, off-white." error={f.colors} />
        <Options name="occasions" label="Combina com quais ocasiões?" options={occasionOptions} selected={p?.occasions ?? []} />
      </Box>
      <Box title="4. Onde aparece">
        <Check name="available" label="Disponível para venda" hint="Desmarcada, a peça aparece como esgotada." defaultChecked={p?.available ?? true} />
        <Check name="is_new" label="É novidade" hint="Aparece na página Novidades." defaultChecked={p?.is_new ?? true} />
        <Check name="is_popular" label="Está entre as mais procuradas" hint="Aparece na página inicial." defaultChecked={p?.is_popular} />
        <Check name="active" label="Mostrar no site" hint="Desmarque para esconder a peça sem excluir." defaultChecked={p?.active ?? true} />
      </Box>
      <Message state={state} />
      <Footer pending={pending} busy={busy} label="Salvar peça" back="/admin/produtos" />
    </form>
  );
}

export function CampaignForm({ campaign: c, today }: { campaign?: Campaign; today: string }) {
  const { state, pending, form } = useForm(saveCampaign);
  const [busy, setBusy] = useState(false);
  const f = state.fields ?? {};
  return (
    <form {...form} className="grid gap-5">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Box title="1. Texto e foto">
        <Field name="label" label="Época" defaultValue={c?.label} maxLength={40} hint="Por exemplo: Fim de ano, Verão, Dia das Mães." error={f.label} />
        <Field name="title" label="Título" defaultValue={c?.title} maxLength={80} error={f.title} />
        <Field name="description" label="Descrição" multiline defaultValue={c?.description} maxLength={300} error={f.description} />
        <PhotoField name="image" label="Fotografia" value={c ? [c.image] : []} error={f.image} onUploading={setBusy} />
        <Options name="occasions" label="Ocasiões mostradas" options={occasionOptions} selected={c?.occasions ?? []} />
      </Box>
      <Box title="2. Quando aparece">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="start" label="Primeiro dia" type="date" defaultValue={c ? dateInput(c.starts_at) : today} error={f.start} />
          <Field name="end" label="Último dia" type="date" defaultValue={c ? dateInput(new Date(Date.parse(c.ends_at) - 1)) : ""} error={f.end} />
        </div>
        <p className="dica">Fora dessas datas a campanha some da página inicial sozinha.</p>
        <Check name="active" label="Campanha ligada" defaultChecked={c?.active ?? true} />
      </Box>
      <Message state={state} />
      <Footer pending={pending} busy={busy} label="Salvar campanha" back="/admin/campanhas" />
    </form>
  );
}

export function HeroForm({ settings: s }: { settings: Settings }) {
  const { state, pending, form } = useForm(saveHero);
  const [busy, setBusy] = useState(false);
  const f = state.fields ?? {};
  return (
    <form {...form} className="caixa grid gap-5">
      <h2>Capa do site</h2>
      <PhotoField name="hero_image" label="Foto principal" value={[s.hero_image]} error={f.hero_image} onUploading={setBusy} hint="É a primeira imagem que a cliente vê. Use uma foto em pé, com espaço acima da cabeça." />
      <Field name="hero_title" label="Título" defaultValue={s.hero_title} maxLength={70} error={f.hero_title} />
      <Field name="hero_text" label="Texto" multiline defaultValue={s.hero_text} maxLength={220} error={f.hero_text} />
      <Message state={state} />
      <Footer pending={pending} busy={busy} label="Salvar capa" />
    </form>
  );
}

export function CategoryForm({ category: c }: { category: Category }) {
  const { state, pending, form } = useForm(saveCategory);
  const [busy, setBusy] = useState(false);
  const f = state.fields ?? {};
  return (
    <form {...form} className="grid gap-5 pt-5">
      <input type="hidden" name="id" value={c.id} />
      <PhotoField name="image" label={`Foto de ${c.name}`} value={[c.image]} error={f.image} onUploading={setBusy} />
      <div><label className="rotulo" htmlFor={`n-${c.id}`}>Nome</label><input id={`n-${c.id}`} name="name" className="entrada" defaultValue={c.name} maxLength={40} aria-invalid={f.name ? true : undefined} />{f.name && <p className="erro">{f.name}</p>}</div>
      <div><label className="rotulo" htmlFor={`d-${c.id}`}>Descrição</label><input id={`d-${c.id}`} name="description" className="entrada" defaultValue={c.description} maxLength={220} /></div>
      <Message state={state} />
      <Footer pending={pending} busy={busy} label="Salvar categoria" />
    </form>
  );
}

export function StoreForm({ settings: s }: { settings: Settings }) {
  const { state, pending, form } = useForm(saveStore);
  const f = state.fields ?? {};
  return (
    <form {...form} className="caixa grid gap-5">
      <Field name="whatsapp" label="WhatsApp da loja" type="tel" inputMode="tel" defaultValue={s.whatsapp ? displayWhatsapp(s.whatsapp) : ""} error={f.whatsapp}
        hint="Com DDD. Todos os botões de compra abrem uma conversa com este número. Vazio, eles abrem o Instagram." />
      <Field name="phone" label="Telefone fixo (opcional)" type="tel" defaultValue={s.phone ?? ""} maxLength={30} error={f.phone} />
      <Field name="email" label="E-mail (opcional)" type="email" defaultValue={s.email ?? ""} maxLength={120} error={f.email} />
      <Field name="address" label="Endereço (opcional)" multiline defaultValue={s.address ?? ""} maxLength={240} error={f.address} />
      <Field name="hours" label="Horário de atendimento (opcional)" multiline defaultValue={s.hours ?? ""} maxLength={240} error={f.hours} />
      <Message state={state} />
      <Footer pending={pending} label="Salvar dados" />
    </form>
  );
}
