import type { Metadata } from "next";
import { ForgotForm } from "@/components/admin/access-forms";

export const metadata: Metadata = { title: "Esqueci minha senha" };
export default function Forgot() {
  return <><h1 className="mb-3">Esqueci minha senha</h1><p className="mb-6">Digite o e-mail que você usa no painel. Enviaremos um link para criar uma senha nova.</p><ForgotForm /></>;
}
