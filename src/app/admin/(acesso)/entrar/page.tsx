import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/admin/access-forms";
import { getAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Entrar" };
export default async function SignIn() {
  if (await getAdmin()) redirect("/admin");
  return <><h1 className="mb-6">Entrar no painel</h1><SignInForm /></>;
}
