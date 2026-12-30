"use client";
import { useRef } from "react";
import { useFormStatus } from "react-dom";

const Submit = ({ children, danger }: { children: React.ReactNode; danger?: boolean }) => {
  const { pending } = useFormStatus();
  return <button className={`botao ${danger ? "bg-[#a01b1b]! text-white! border-[#a01b1b]!" : "botao-forte"}`} disabled={pending}>{pending ? "Aguarde…" : children}</button>;
};

type Props = { action: (form: FormData) => Promise<void>; id: string; trigger: string; about: string; title: string; text: string; confirm: string; danger?: boolean };
export function Confirm({ action, id, trigger, about, title, text, confirm, danger }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={`botao ${danger ? "botao-perigo" : ""}`} onClick={() => ref.current?.showModal()}>{trigger}<span className="sr-only">: {about}</span></button>
      <dialog ref={ref} aria-label={title}>
        <h2 className="mb-2">{title}</h2>
        <p className="mb-6">{text}</p>
        <form action={async (f) => { await action(f); ref.current?.close(); }} className="flex flex-wrap gap-3">
          <input type="hidden" name="id" value={id} />
          <Submit danger={danger}>{confirm}</Submit>
          <button type="button" className="botao" onClick={() => ref.current?.close()}>Voltar</button>
        </form>
      </dialog>
    </>
  );
}
export function QuickButton({ action, id, field, value, children, about }: { action: (form: FormData) => Promise<void>; id: string; field: string; value: string; children: string; about: string }) {
  return <form action={action}><input type="hidden" name="id" value={id} /><input type="hidden" name={field} value={value} /><Quick about={about}>{children}</Quick></form>;
}
const Quick = ({ children, about }: { children: string; about: string }) => {
  const { pending } = useFormStatus();
  return <button className="botao" disabled={pending}>{pending ? "Aguarde…" : children}<span className="sr-only">: {about}</span></button>;
};
