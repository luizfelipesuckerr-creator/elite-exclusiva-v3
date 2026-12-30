"use client";
import { useState } from "react";
import { uploadPhoto } from "@/lib/actions/photos";
import { Icon } from "../icons";
import { Photo } from "../photo";

const MAX_SIDE = 2000;

/** Reduz a foto no próprio celular antes de enviar: menos espera e menos dados móveis. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 2_500_000 && file.type !== "image/heic") return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise((ok) => canvas.toBlob((b) => ok(b ?? file), "image/jpeg", 0.9));
  } catch {
    return file; // o servidor confere e explica o problema
  }
}

type Props = { name: string; label: string; hint?: string; value?: string[]; max?: number; error?: string; onUploading?: (busy: boolean) => void };

export function PhotoField({ name, label, hint, value = [], max = 1, error, onUploading }: Props) {
  const [photos, setPhotos] = useState(value);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const single = max === 1;

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); onUploading?.(true); setProblem(undefined);
    const room = single ? 1 : max - photos.length;
    if (files.length > room) setProblem(`Cabem no máximo ${max} fotos.`);
    for (const file of Array.from(files).slice(0, room)) {
      try {
        const form = new FormData();
        form.set("file", await shrink(file), "foto");
        const result = await uploadPhoto(form);
        if ("error" in result) setProblem(result.error);
        else setPhotos((list) => (single ? [result.path] : [...list, result.path]));
      } catch {
        setProblem("A foto não foi enviada. Verifique a internet e tente de novo.");
      }
    }
    setBusy(false); onUploading?.(false);
  }

  const message = problem ?? error;
  return (
    <div>
      <p className="rotulo" id={`${name}-rotulo`}>{label}</p>
      {hint && <p className="dica mb-3">{hint}</p>}
      {photos.map((p) => <input key={p} type="hidden" name={name} value={p} />)}
      <div className={single ? "max-w-xs" : "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"}>
        {photos.map((p, i) => (
          <figure key={p} className="grid content-start gap-2">
            <div className="relative aspect-[3/4] overflow-hidden rounded-lg">
              <Photo path={p} alt={single ? "Foto atual" : `Foto ${i + 1}`} sizes="320px" />
              {!single && i === 0 && <span className="absolute left-2 top-2 rounded bg-ink px-2 py-0.5 text-sm font-semibold text-white">Principal</span>}
            </div>
            {!single && (
              <div className="grid gap-1.5">
                {i > 0 && <button type="button" className="botao min-h-11! px-2! text-base!" onClick={() => setPhotos([p, ...photos.filter((x) => x !== p)])}>Usar como principal</button>}
                <button type="button" className="botao botao-perigo min-h-11! px-2! text-base!" onClick={() => setPhotos(photos.filter((x) => x !== p))}>Remover<span className="sr-only"> foto {i + 1}</span></button>
              </div>
            )}
          </figure>
        ))}
      </div>
      {(single || photos.length < max) && (
        <label className={`botao relative mt-3 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-[#8a6a2b] ${busy ? "opacity-60" : ""}`}>
          <Icon name="camera" />
          <span aria-live="polite">{busy ? "Enviando foto…" : photos.length ? (single ? "Trocar foto" : "Adicionar mais fotos") : "Escolher foto"}</span>
          <input type="file" accept="image/*" multiple={!single} disabled={busy} aria-labelledby={`${name}-rotulo`} aria-invalid={message ? true : undefined}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0" onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
        </label>
      )}
      {message && <p className="erro" role="alert">{message}</p>}
    </div>
  );
}
