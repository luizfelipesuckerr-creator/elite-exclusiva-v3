import { connection } from "next/server";
import { Footer } from "@/components/footer";
import { Nav } from "@/components/nav";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  // Renderização por visita: vigência das promoções e nonce da CSP sempre corretos.
  // Os dados continuam em cache (lib/data.ts).
  await connection();
  return (
    <>
      <a href="#conteudo" className="skip">Pular para o conteúdo</a>
      <Nav />
      <main id="conteudo" tabIndex={-1} className="outline-none">{children}</main>
      <Footer />
    </>
  );
}
