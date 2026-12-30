"use client";
import { startTransition, useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/lib/actions/form";

type Action = (prev: FormState, form: FormData) => Promise<FormState>;

/** Envia sem que o React limpe o formulário: se houver erro, nada do que foi digitado se perde. */
export function useForm(action: Action) {
  const [state, dispatch, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.fields) ref.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    const data = new FormData(e.currentTarget);
    startTransition(() => dispatch(data));
  };
  return { state, pending, form: { ref, onSubmit, noValidate: true } };
}

export function Message({ state }: { state: FormState }) {
  return (
    <div aria-live="polite">
      {state.error && <p className="rounded-lg border border-[#d9a9a9] bg-[#fdf0f0] px-4 py-3 font-semibold text-[#8a1717]">{state.error}</p>}
      {state.ok && <p className="rounded-lg border border-[#a9cfb3] bg-[#ecf7ef] px-4 py-3 font-semibold text-[#17602b]">{state.ok}</p>}
    </div>
  );
}

type FieldProps = { name: string; label: string; hint?: string; error?: string; multiline?: boolean; options?: { value: string; label: string }[] }
  & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "onChange"> & { onChange?: (value: string) => void };

export function Field({ name, label, hint, error, multiline, options, className = "", onChange, ...input }: FieldProps) {
  const described = [hint && `${name}-dica`, error && `${name}-erro`].filter(Boolean).join(" ") || undefined;
  const common = { id: name, name, className: "entrada", "aria-invalid": error ? true : undefined, "aria-describedby": described };
  const change = (e: { target: { value: string } }) => onChange?.(e.target.value);
  const { defaultValue, value, maxLength, placeholder } = input;
  return (
    <div className={className}>
      <label className="rotulo" htmlFor={name}>{label}</label>
      {multiline ? <textarea {...common} defaultValue={defaultValue} maxLength={maxLength} placeholder={placeholder} onChange={change} />
        : options ? <select {...common} {...(value !== undefined ? { value } : { defaultValue })} onChange={change}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
        : <input type="text" {...common} {...input} onChange={change} />}
      {hint && <p id={`${name}-dica`} className="dica mt-1.5">{hint}</p>}
      {error && <p id={`${name}-erro`} className="erro">{error}</p>}
    </div>
  );
}

export const Check = ({ name, label, hint, defaultChecked }: { name: string; label: string; hint?: string; defaultChecked?: boolean }) => (
  <label className="marcar">
    <input type="checkbox" name={name} defaultChecked={defaultChecked} />
    <span><strong className="font-semibold">{label}</strong>{hint && <span className="dica block">{hint}</span>}</span>
  </label>
);

export const Options = ({ name, label, options, selected }: { name: string; label: string; options: { value: string; label: string }[]; selected: string[] }) => (
  <fieldset>
    <legend className="rotulo">{label}</legend>
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o.value} className="opcao"><input type="checkbox" name={name} value={o.value} defaultChecked={selected.includes(o.value)} /><span>{o.label}</span></label>
      ))}
    </div>
  </fieldset>
);
