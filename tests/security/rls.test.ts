// Ataca o banco diretamente, sem passar pelo site: é o que alguém com a chave pública conseguiria fazer.
// Só roda contra um Supabase LOCAL. Uso: npm run test:security
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(url)) throw new Error("Os testes de segurança só rodam contra um Supabase local.");
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const root = createClient(url, process.env.SUPABASE_SECRET_KEY!, opts);
const client = () => createClient(url, process.env.SUPABASE_PUBLISHABLE_KEY!, opts);

const password = `T-${crypto.randomUUID()}`;
const users: string[] = [];
let anon: SupabaseClient, outsider: SupabaseClient, editor: SupabaseClient, owner: SupabaseClient, category: string;
const day = 86_400_000;
const at = (d: number) => new Date(Date.now() + d * day).toISOString();
const promo = (name: string, from: number, to: number, extra = {}) => ({ name: `RLS ${name}`, image: "editorial/hero", active: true, starts_at: at(from), ends_at: at(to), ...extra });

async function login(role?: "owner" | "editor") {
  const email = `rls-${crypto.randomUUID()}@example.com`;
  const { data, error } = await root.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  users.push(data.user.id);
  if (role) await root.from("admin_users").insert({ user_id: data.user.id, name: "RLS", role }).throwOnError();
  const c = client();
  const signed = await c.auth.signInWithPassword({ email, password });
  if (signed.error) throw signed.error;
  return c;
}
beforeAll(async () => {
  anon = client();
  [outsider, editor, owner] = await Promise.all([login(), login("editor"), login("owner")]);
  category = (await root.from("categories").select("id").eq("slug", "vestidos").single().throwOnError()).data!.id;
  await root.from("promotions").insert([
    promo("ativa", -1, 1), promo("futura", 1, 2), promo("vencida", -3, -1), { ...promo("desligada", -1, 1), active: false },
  ]).throwOnError();
});
afterAll(async () => {
  await root.from("promotions").delete().like("name", "RLS %");
  await root.from("products").delete().like("name", "RLS %");
  for (const id of users) await root.auth.admin.deleteUser(id);
});

const names = async (c: SupabaseClient) => ((await c.from("promotions").select("name").like("name", "RLS %")).data ?? []).map((p) => p.name).sort();

describe("visitante", () => {
  it("só enxerga promoções vigentes", async () => expect(await names(anon)).toEqual(["RLS ativa"]));
  it("não escreve em nada", async () => {
    for (const t of ["promotions", "products", "campaigns", "categories", "store_settings", "admin_users"])
      expect((await anon.from(t).insert({ name: "x" })).error, t).not.toBeNull();
    expect((await anon.from("store_settings").update({ whatsapp: "5511999999999" }).eq("id", true)).error).not.toBeNull();
    expect((await anon.from("promotions").delete().like("name", "RLS %")).error).not.toBeNull();
  });
  it("não lê equipe nem limitador", async () => {
    for (const t of ["admin_users", "rate_limits"]) expect((await anon.from(t).select("*")).error, t).not.toBeNull();
    expect((await anon.rpc("hit_rate_limit", { p_key: "x", p_limit: 1, p_window_seconds: 1 })).error).not.toBeNull();
  });
  it("não envia nem lista arquivos", async () => {
    expect((await anon.storage.from("media").upload("fotos/x.webp", new Blob(["x"], { type: "image/webp" }))).error).not.toBeNull();
    expect((await anon.storage.from("media").list("fotos")).data ?? []).toEqual([]);
  });
  it("não cria conta sozinha", async () => expect((await anon.auth.signUp({ email: "novo-rls@example.com", password })).error).not.toBeNull());
});

describe("conta autenticada fora da equipe", () => {
  it("vê o mesmo que uma visitante", async () => expect(await names(outsider)).toEqual(["RLS ativa"]));
  it("não vira administradora", async () =>
    expect((await outsider.from("admin_users").insert({ user_id: users[0], name: "x", role: "owner" })).error).not.toBeNull());
  it("não cria nem altera promoções", async () => {
    expect((await outsider.from("promotions").insert(promo("invasora", -1, 1))).error).not.toBeNull();
    expect((await outsider.from("promotions").update({ name: "RLS hackeada" }).like("name", "RLS %").select()).data).toEqual([]);
  });
  it("não envia arquivos", async () =>
    expect((await outsider.storage.from("media").upload("fotos/y.webp", new Blob(["x"], { type: "image/webp" }))).error).not.toBeNull());
});

describe("vendedora (editor)", () => {
  it("gerencia promoções e peças", async () => {
    expect((await names(editor)).length).toBe(4);
    expect((await editor.from("promotions").insert(promo("da equipe", 5, 6))).error).toBeNull();
    const p = await editor.from("products").insert({ name: "RLS peça", slug: "rls-peca", category_id: category, price_cents: 1000, images: ["editorial/hero"] }).select("code").single();
    expect(p.error).toBeNull();
    expect(p.data!.code).toMatch(/^EE-\d{4,}$/);
  });
  it("não muda dados da loja, campanhas nem o próprio papel", async () => {
    expect((await editor.from("store_settings").update({ hero_title: "Mudou" }).eq("id", true).select()).data).toEqual([]);
    expect((await editor.from("campaigns").insert({ ...promo("c", 1, 2), label: "x", title: "x" })).error).not.toBeNull();
    expect((await editor.from("admin_users").update({ role: "owner" }).eq("name", "RLS")).error).not.toBeNull();
  });
  it("só envia WebP", async () =>
    expect((await editor.storage.from("media").upload("fotos/z.html", new Blob(["<script>"], { type: "text/html" }))).error).not.toBeNull());
});

describe("regras do banco", () => {
  it("dona edita dados da loja", async () => {
    const { data } = await owner.from("store_settings").select("hero_title").single();
    expect((await owner.from("store_settings").update({ hero_title: data!.hero_title }).eq("id", true).select("id")).data).toHaveLength(1);
  });
  it("recusa preço promocional maior e datas invertidas", async () => {
    expect((await editor.from("promotions").insert(promo("ruim", -1, 1, { original_price_cents: 100, promo_price_cents: 200 }))).error).not.toBeNull();
    expect((await editor.from("promotions").insert(promo("ruim", 2, 1))).error).not.toBeNull();
  });
  it("mantém um único destaque", async () => {
    await editor.from("promotions").update({ is_main: true }).eq("name", "RLS ativa").throwOnError();
    await editor.from("promotions").update({ is_main: true }).eq("name", "RLS futura").throwOnError();
    expect((await editor.from("promotions").select("name").eq("is_main", true)).data).toEqual([{ name: "RLS futura" }]);
  });
  it("preço da peça acompanha só a promoção vigente", async () => {
    const { data: p } = await editor.from("products").select("id").eq("name", "RLS peça").single();
    const prices = { original_price_cents: 1000, promo_price_cents: 700, product_id: p!.id };
    await editor.from("promotions").insert([promo("p1", -1, 1, prices), promo("p2", -5, -2, { ...prices, promo_price_cents: 100 }), promo("p3", 1, 2, { ...prices, promo_price_cents: 200 })]).throwOnError();
    for (const c of [anon, editor]) expect((await c.from("catalog").select("final_price_cents").eq("id", p!.id).single()).data!.final_price_cents).toBe(700);
  });
  it("limitador bloqueia, inclusive em paralelo", async () => {
    const key = crypto.randomUUID();
    const r = await Promise.all(Array.from({ length: 12 }, () => root.rpc("hit_rate_limit", { p_key: key, p_limit: 5, p_window_seconds: 60 })));
    expect(r.filter((x) => x.data === true)).toHaveLength(5);
  });
});
