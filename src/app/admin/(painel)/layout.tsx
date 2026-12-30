import Link from "next/link";
import { Icon } from "@/components/icons";
import { Menu } from "@/components/admin/menu";
import { signOut } from "@/lib/actions/auth";
import { requireAdmin } from "@/lib/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[17rem_1fr]">
      <a href="#conteudo" className="skip">Pular para o conteúdo</a>
      <header className="bg-ink text-white lg:sticky lg:top-0 lg:h-screen">
        <div className="flex h-full flex-col gap-4 px-4 py-4 lg:gap-8 lg:py-8">
          <div className="flex items-center justify-between gap-3 px-1 lg:grid">
            <p className="leading-none"><span className="font-display text-2xl uppercase tracking-[0.2em]">Elite</span><span className="mt-1 block text-[0.6rem] uppercase tracking-[0.38em] text-gold-light">Exclusiva</span></p>
            <Link href="/" target="_blank" className="inline-flex min-h-11 items-center text-gold-light underline underline-offset-4">Ver o site</Link>
          </div>
          <Menu owner={admin.role === "owner"} />
          <form action={signOut} className="hidden lg:mt-auto lg:block">
            <p className="mb-1 px-3 text-soft">{admin.name}</p>
            <button className="flex min-h-12 w-full items-center gap-3 rounded-lg px-3 font-medium hover:bg-white/10"><Icon name="exit" />Sair</button>
          </form>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1} className="min-w-0 px-4 py-8 outline-none sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto grid max-w-5xl gap-7">{children}</div>
        <form action={signOut} className="mt-14 lg:hidden"><button className="botao w-full"><Icon name="exit" />Sair do painel</button></form>
      </main>
    </div>
  );
}
