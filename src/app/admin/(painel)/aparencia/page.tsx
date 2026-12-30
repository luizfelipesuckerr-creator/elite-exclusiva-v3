import type { Metadata } from "next";
import { CategoryForm, HeroForm } from "@/components/admin/forms";
import { Title } from "@/components/admin/ui";
import { adminCategories, adminSettings } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { isEditorial } from "@/lib/photo";

export const metadata: Metadata = { title: "Fotos do site" };
export default async function Appearance() {
  await requireAdmin("owner");
  const [settings, categories] = await Promise.all([adminSettings(), adminCategories()]);
  const provisional = [settings.hero_image, ...categories.map((c) => c.image)].filter(isEditorial).length;
  return (
    <>
      <Title>Fotos do site</Title>
      {provisional > 0 && (
        <div className="caixa border-[#d8bd82]! bg-[#fbf6ea]!"><p><strong>{provisional === 1 ? "1 foto ainda é provisória." : `${provisional} fotos ainda são provisórias.`}</strong> Elas vieram de um banco de imagens e não mostram peças da loja. Troque por fotos suas.</p></div>
      )}
      <HeroForm settings={settings} />
      <section className="caixa grid gap-3">
        <h2>Categorias</h2>
        {categories.map((c) => (
          <details key={c.id} className="rounded-lg border border-[#dedad1] px-4 py-2">
            <summary className="min-h-11 content-center font-semibold">{c.name}{isEditorial(c.image) && <span className="dica font-normal"> (foto provisória)</span>}</summary>
            <CategoryForm category={c} />
          </details>
        ))}
      </section>
    </>
  );
}
