import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getCategories } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { publicClient, supabaseConfigured } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const categories = await getCategories();
  const products: { slug: string; updated_at: string }[] = [];
  // O Supabase devolve até 1.000 linhas por consulta.
  for (let from = 0; supabaseConfigured && from < 40_000; from += 1000) {
    const { data } = await publicClient().from("products").select("slug,updated_at").eq("active", true).order("id").range(from, from + 999);
    products.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return [
    ...["", "/colecoes", "/promocoes", "/novidades", "/contato"].map((p) => ({ url: SITE_URL + p })),
    ...categories.map((c) => ({ url: `${SITE_URL}/colecoes/${c.slug}` })),
    ...products.map((p) => ({ url: `${SITE_URL}/produto/${p.slug}`, lastModified: p.updated_at })),
  ];
}
