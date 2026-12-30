"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, withinLimit } from "../auth";
import { SITE_URL } from "../site";
import { sessionClient } from "../supabase/server";
import type { FormState } from "./form";

const TOO_MANY = "Muitas tentativas. Aguarde 15 minutos e tente de novo.";
const OFFLINE = "Não foi possível conectar agora. Tente de novo em instantes.";
const email = z.email().max(120).transform((s) => s.toLowerCase());

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z.object({ email, password: z.string().min(1).max(200) }).safeParse({ email: String(form.get("email") ?? "").trim(), password: form.get("password") });
  if (!parsed.success) return { error: "Preencha o e-mail e a senha." };
  try {
    if (!(await withinLimit("login", parsed.data.email))) return { error: TOO_MANY };
  } catch (e) {
    console.error("[login]", e);
    return { error: OFFLINE };
  }
  const supabase = await sessionClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  // A mesma resposta para senha errada, e-mail inexistente ou conta fora da equipe.
  const wrong = { error: "E-mail ou senha incorretos." };
  if (error || !data.user) return wrong;
  const { data: member } = await supabase.from("admin_users").select("role").eq("user_id", data.user.id).maybeSingle();
  if (!member) {
    await supabase.auth.signOut();
    return wrong;
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await sessionClient();
  await supabase.auth.signOut();
  redirect("/admin/entrar");
}

export async function requestReset(_: FormState, form: FormData): Promise<FormState> {
  const parsed = email.safeParse(String(form.get("email") ?? "").trim());
  if (!parsed.success) return { error: "Digite um e-mail válido." };
  try {
    if (!(await withinLimit("senha", parsed.data))) return { error: TOO_MANY };
  } catch (e) {
    console.error("[senha]", e);
    return { error: OFFLINE };
  }
  const supabase = await sessionClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${SITE_URL}/admin/redefinir-senha` });
  if (error) console.error("[senha]", error.code);
  // Não revela se o e-mail existe.
  return { ok: "Se este e-mail estiver cadastrado, o link chega em alguns minutos. Confira também o spam." };
}

export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get("password") ?? "");
  if (password.length < 10 || password.length > 72) return { error: "A senha precisa ter de 10 a 72 caracteres." };
  if (password !== form.get("confirm")) return { error: "As duas senhas não são iguais." };
  const supabase = await sessionClient();
  // O link só é consumido aqui: leitores de e-mail que "abrem" links não gastam o token.
  const token = String(form.get("token_hash") ?? "");
  const code = String(form.get("code") ?? "");
  const { error } = token
    ? await supabase.auth.verifyOtp({ type: "recovery", token_hash: token })
    : await supabase.auth.exchangeCodeForSession(code);
  // Se a senha escolhida foi recusada na primeira tentativa, o link já foi gasto e vale a sessão aberta por ele.
  const opened = !error || (form.get("retry") === "1" && Boolean((await supabase.auth.getUser()).data.user));
  if (!opened) return { error: "Este link expirou ou já foi usado. Peça um novo em “Esqueci minha senha”." };
  const { error: updateError } = await supabase.auth.updateUser({ password });
  if (updateError) return { error: "Escolha uma senha diferente e mais forte.", retry: true };
  await supabase.auth.signOut({ scope: "others" });
  await requireAdmin();
  redirect("/admin");
}
