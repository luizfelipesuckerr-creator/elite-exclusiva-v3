"use server";
import { randomBytes } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "../auth";
import { normalizeWhatsapp } from "../contact";
import { PUBLIC_TAG } from "../data";
import { dateInput, endOfDay, parsePrice, periodStatus, slugify, startOfDay } from "../format";
import { isEditorial, isPhotoPath, photoFiles } from "../photo";
import { OCCASIONS, SIZES } from "../site";
import { sessionClient } from "../supabase/server";
import type { FormState } from "./form";

const GENERIC = "Não foi possível salvar. Confira os campos e tente de novo.";

// ---------------------------------------------------------------- validação
const text = (max: number, min = 0, message = "Preencha este campo.") =>
  z.string().trim().min(min, message).max(max, `Use no máximo ${max} caracteres.`);
const photo = z.string({ error: "Envie uma foto." }).refine(isPhotoPath, "Envie uma foto.");
const uuidOrNull = z.preprocess((v) => v || null, z.uuid().nullable());
const checkbox = z.preprocess((v) => v === "on", z.boolean());
const day = z.string().refine((s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(startOfDay(s))), "Escolha a data.");
const price = z.string().transform((s, ctx) => {
  const cents = parsePrice(s);
  if (cents === null) { ctx.addIssue({ code: "custom", message: "Digite o preço assim: 129,90" }); return z.NEVER; }
  return cents;
});
const optionalPrice = z.preprocess((v) => (String(v ?? "").trim() === "" ? null : v), price.nullable());
const occasions = z.array(z.enum(OCCASIONS.map((o) => o.slug) as [string, ...string[]]));

const period = <T extends { start: string; end: string }>(v: T, ctx: z.RefinementCtx) => {
  if (v.end < v.start) ctx.addIssue({ code: "custom", path: ["end"], message: "A data final precisa ser igual ou depois da inicial." });
};

const promotionSchema = z.object({
  name: text(90, 2, "Dê um nome para a promoção."), description: text(600), image: photo,
  original_price_cents: optionalPrice, promo_price_cents: optionalPrice,
  start: day, end: day, category_id: uuidOrNull, product_id: uuidOrNull, is_main: checkbox, active: checkbox,
}).superRefine(period).superRefine((v, ctx) => {
  const { original_price_cents: o, promo_price_cents: p } = v;
  if (o === null && p !== null) ctx.addIssue({ code: "custom", path: ["original_price_cents"], message: "Informe também o preço original." });
  if (p === null && o !== null) ctx.addIssue({ code: "custom", path: ["promo_price_cents"], message: "Informe também o preço promocional." });
  if (o !== null && p !== null && p >= o) ctx.addIssue({ code: "custom", path: ["promo_price_cents"], message: "O preço promocional precisa ser menor que o original." });
});
const productSchema = z.object({
  name: text(90, 2, "Dê um nome para a peça."), description: text(2000), code: text(30),
  category_id: z.uuid("Escolha a categoria."), price_cents: price,
  images: z.array(photo).min(1, "Envie pelo menos uma foto.").max(8, "Use no máximo 8 fotos."),
  sizes: z.array(z.enum(SIZES as [string, ...string[]])),
  colors: z.string().max(300).transform((s) => [...new Set(s.split(",").map((c) => c.trim().slice(0, 30)).filter(Boolean))].slice(0, 15)),
  occasions, available: checkbox, is_new: checkbox, is_popular: checkbox, active: checkbox,
});
const campaignSchema = z.object({
  label: text(40, 2, "Preencha este campo."), title: text(80, 2, "Escreva o título."), description: text(300), image: photo,
  occasions, start: day, end: day, active: checkbox,
}).superRefine(period);

const problems = (e: z.ZodError): FormState => {
  const fields: Record<string, string> = {};
  for (const i of e.issues) fields[String(i.path[0])] ??= i.message;
  return { error: "Confira os campos destacados.", fields };
};
const read = (form: FormData, lists: string[] = []) => ({
  ...Object.fromEntries([...form.keys()].map((k) => [k, form.get(k)])),
  ...Object.fromEntries(lists.map((k) => [k, form.getAll(k)])),
});
const idOf = (form: FormData) => z.uuid().safeParse(form.get("id")).data ?? null;

/** Reabrir e salvar uma promoção encerrada à mão não pode reativá-la: a data só muda se foi editada. */
const keep = (stored: string | undefined, day: string, fresh: string) => (stored && dateInput(stored) === day ? stored : fresh);

type Db = Awaited<ReturnType<typeof sessionClient>>;
/** Apaga do Storage as fotos que ninguém mais usa. */
async function removePhotos(db: Db, paths: string[]) {
  for (const path of new Set(paths)) {
    if (isEditorial(path) || !isPhotoPath(path)) continue;
    const uses = await Promise.all([
      db.from("products").select("id", { count: "exact", head: true }).contains("images", [path]),
      db.from("promotions").select("id", { count: "exact", head: true }).eq("image", path),
      db.from("campaigns").select("id", { count: "exact", head: true }).eq("image", path),
      db.from("categories").select("id", { count: "exact", head: true }).eq("image", path),
      db.from("store_settings").select("id", { count: "exact", head: true }).eq("hero_image", path),
    ]);
    if (uses.every((u) => !u.error && u.count === 0)) await db.storage.from("media").remove(photoFiles(path));
  }
}

// ---------------------------------------------------------------- promoções
export async function savePromotion(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = promotionSchema.safeParse(read(form));
  if (!parsed.success) return problems(parsed.error);
  const { start, end, ...rest } = parsed.data;
  const id = idOf(form);
  const db = await sessionClient();
  const old = id ? (await db.from("promotions").select("image,starts_at,ends_at").eq("id", id).maybeSingle()).data : null;
  if (id && !old) return { error: "Esta promoção não existe mais." };
  const row = { ...rest, starts_at: keep(old?.starts_at, start, startOfDay(start)), ends_at: keep(old?.ends_at, end, endOfDay(end)) };
  const { data, error } = id
    ? await db.from("promotions").update(row).eq("id", id).select("id")
    : await db.from("promotions").insert(row).select("id");
  if (error || !data?.length) { console.error("[promoções]", error); return { error: GENERIC }; }
  if (old && old.image !== row.image) await removePhotos(db, [old.image]);
  updateTag(PUBLIC_TAG);
  redirect(`/admin/promocoes?aviso=${periodStatus(row)}`);
}

export async function togglePromotion(form: FormData) {
  await requireAdmin();
  const id = idOf(form);
  if (!id) return;
  const db = await sessionClient();
  await db.from("promotions").update({ active: form.get("active") === "true" }).eq("id", id).throwOnError();
  updateTag(PUBLIC_TAG);
}

export async function endPromotion(form: FormData) {
  await requireAdmin();
  const id = idOf(form);
  if (!id) return;
  const db = await sessionClient();
  await db.from("promotions").update({ ends_at: new Date().toISOString() }).eq("id", id).lt("starts_at", new Date().toISOString()).throwOnError();
  updateTag(PUBLIC_TAG);
}

export async function deletePromotion(form: FormData) {
  await requireAdmin();
  const id = idOf(form);
  if (!id) return;
  const db = await sessionClient();
  const { data } = await db.from("promotions").delete().eq("id", id).select("image").throwOnError();
  await removePhotos(db, (data ?? []).map((p) => p.image));
  updateTag(PUBLIC_TAG);
  redirect("/admin/promocoes?aviso=excluida");
}

// ---------------------------------------------------------------- peças
export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = productSchema.safeParse(read(form, ["images", "sizes", "occasions"]));
  if (!parsed.success) return problems(parsed.error);
  const { code, ...rest } = parsed.data;
  const id = idOf(form);
  const db = await sessionClient();
  const old = id ? (await db.from("products").select("images").eq("id", id).maybeSingle()).data : null;
  if (id && !old) return { error: "Esta peça não existe mais." };
  // Sem código, o banco gera o próximo (EE-0001). O endereço não muda ao editar, para não quebrar links.
  const row = { ...rest, ...(code && { code }) };
  const { data, error } = id
    ? await db.from("products").update(row).eq("id", id).select("id")
    : await db.from("products").insert({ ...row, slug: `${slugify(rest.name) || "peca"}-${randomBytes(3).toString("hex")}` }).select("id");
  if (error?.code === "23505") return { error: "Confira os campos destacados.", fields: { code: "Já existe uma peça com este código." } };
  if (error || !data?.length) { console.error("[peças]", error); return { error: GENERIC }; }
  if (old) await removePhotos(db, (old.images as string[]).filter((p) => !rest.images.includes(p)));
  updateTag(PUBLIC_TAG);
  redirect("/admin/produtos?aviso=salva");
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  const id = idOf(form);
  if (!id) return;
  const db = await sessionClient();
  const { data } = await db.from("products").delete().eq("id", id).select("images").throwOnError();
  await removePhotos(db, (data ?? []).flatMap((p) => p.images as string[]));
  updateTag(PUBLIC_TAG);
  redirect("/admin/produtos?aviso=excluida");
}

export async function toggleProduct(form: FormData) {
  await requireAdmin();
  const id = idOf(form);
  if (!id) return;
  const db = await sessionClient();
  await db.from("products").update({ available: form.get("available") === "true" }).eq("id", id).throwOnError();
  updateTag(PUBLIC_TAG);
}

// ---------------------------------------------------------------- campanhas (dona)
export async function saveCampaign(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("owner");
  const parsed = campaignSchema.safeParse(read(form, ["occasions"]));
  if (!parsed.success) return problems(parsed.error);
  const { start, end, ...rest } = parsed.data;
  const id = idOf(form);
  const db = await sessionClient();
  const old = id ? (await db.from("campaigns").select("image,starts_at,ends_at").eq("id", id).maybeSingle()).data : null;
  if (id && !old) return { error: "Esta campanha não existe mais." };
  const row = { ...rest, starts_at: startOfDay(start), ends_at: endOfDay(end) };
  const { data, error } = id
    ? await db.from("campaigns").update(row).eq("id", id).select("id")
    : await db.from("campaigns").insert(row).select("id");
  if (error || !data?.length) { console.error("[campanhas]", error); return { error: GENERIC }; }
  if (old && old.image !== row.image) await removePhotos(db, [old.image]);
  updateTag(PUBLIC_TAG);
  redirect("/admin/campanhas?aviso=salva");
}

export async function deleteCampaign(form: FormData) {
  await requireAdmin("owner");
  const id = idOf(form);
  if (!id) return;
  const db = await sessionClient();
  const { data } = await db.from("campaigns").delete().eq("id", id).select("image").throwOnError();
  await removePhotos(db, (data ?? []).map((c) => c.image));
  updateTag(PUBLIC_TAG);
  redirect("/admin/campanhas?aviso=excluida");
}

// ---------------------------------------------------------------- aparência e dados da loja (dona)
export async function saveHero(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("owner");
  const parsed = z.object({ hero_title: text(70, 3), hero_text: text(220, 3), hero_image: photo }).safeParse(read(form));
  if (!parsed.success) return problems(parsed.error);
  const db = await sessionClient();
  const { data: old } = await db.from("store_settings").select("hero_image").single();
  const { data, error } = await db.from("store_settings").update(parsed.data).eq("id", true).select("id");
  if (error || !data?.length) return { error: GENERIC };
  if (old && old.hero_image !== parsed.data.hero_image) await removePhotos(db, [old.hero_image]);
  updateTag(PUBLIC_TAG);
  return { ok: "Pronto! A capa do site foi atualizada." };
}

export async function saveCategory(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("owner");
  const id = idOf(form);
  const parsed = z.object({ name: text(40, 2), description: text(220), image: photo }).safeParse(read(form));
  if (!parsed.success) return problems(parsed.error);
  const db = await sessionClient();
  const { data: old } = await db.from("categories").select("image").eq("id", id ?? "").maybeSingle();
  if (!old) return { error: GENERIC };
  const { data, error } = await db.from("categories").update(parsed.data).eq("id", id).select("id");
  if (error || !data?.length) return { error: GENERIC };
  if (old.image !== parsed.data.image) await removePhotos(db, [old.image]);
  updateTag(PUBLIC_TAG);
  return { ok: "Categoria atualizada." };
}

export async function saveStore(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("owner");
  const blank = (v: string) => v || null;
  const parsed = z.object({
    whatsapp: z.string().trim().transform((s, ctx) => {
      if (!s) return null;
      const n = normalizeWhatsapp(s);
      if (!n) ctx.addIssue({ code: "custom", message: "Digite o número com DDD, por exemplo (00) 90000-0000." });
      return n;
    }),
    phone: text(30).transform(blank),
    email: z.union([z.literal(""), z.email("Digite um e-mail válido.").max(120)]).transform(blank),
    address: text(240).transform(blank), hours: text(240).transform(blank),
  }).safeParse(read(form));
  if (!parsed.success) return problems(parsed.error);
  const { data, error } = await (await sessionClient()).from("store_settings").update(parsed.data).eq("id", true).select("id");
  if (error || !data?.length) return { error: GENERIC };
  updateTag(PUBLIC_TAG);
  return { ok: "Dados da loja salvos." };
}
