"use client";
import Link from "next/link";
import { requestReset, resetPassword, signIn } from "@/lib/actions/auth";
import { Field, Message, useForm } from "./fields";

export function SignInForm() {
  const { state, pending, form } = useForm(signIn);
  return (
    <form {...form} className="grid gap-5">
      <Field name="email" label="E-mail" type="email" autoComplete="username" inputMode="email" autoCapitalize="none" />
      <Field name="password" label="Senha" type="password" autoComplete="current-password" />
      <Message state={state} />
      <button className="botao botao-forte" disabled={pending}>{pending ? "Entrando…" : "Entrar"}</button>
      <Link className="inline-flex min-h-11 items-center justify-center font-medium underline underline-offset-4" href="/admin/esqueci-senha">Esqueci minha senha</Link>
    </form>
  );
}
export function ForgotForm() {
  const { state, pending, form } = useForm(requestReset);
  return (
    <form {...form} className="grid gap-5">
      <Field name="email" label="E-mail" type="email" autoComplete="username" inputMode="email" autoCapitalize="none" />
      <Message state={state} />
      <button className="botao botao-forte" disabled={pending}>{pending ? "Enviando…" : "Enviar link"}</button>
      <Link className="inline-flex min-h-11 items-center justify-center font-medium underline underline-offset-4" href="/admin/entrar">Voltar para o login</Link>
    </form>
  );
}
export function ResetForm({ token, code }: { token: string; code: string }) {
  const { state, pending, form } = useForm(resetPassword);
  return (
    <form {...form} className="grid gap-5">
      <input type="hidden" name="token_hash" value={token} />
      <input type="hidden" name="code" value={code} />
      <input type="hidden" name="retry" value={state.retry ? "1" : ""} />
      <Field name="password" label="Nova senha" type="password" autoComplete="new-password" hint="Pelo menos 10 caracteres. Uma frase curta funciona bem." />
      <Field name="confirm" label="Repita a senha" type="password" autoComplete="new-password" />
      <Message state={state} />
      <button className="botao botao-forte" disabled={pending}>{pending ? "Salvando…" : "Salvar senha"}</button>
    </form>
  );
}
