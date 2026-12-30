"use client";
import { useRef, useState } from "react";
import { photoUrl } from "@/lib/photo";
import { Icon } from "./icons";
import { Photo } from "./photo";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const alt = (i: number) => (images.length > 1 ? `${name}, foto ${i + 1} de ${images.length}` : name);

  const goTo = (i: number) => {
    const el = strip.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollTo({ left: i * el.clientWidth, behavior: calm ? "auto" : "smooth" });
    setCurrent(i);
  };
  const zoom = () => { dialog.current?.showModal(); setOpen(true); };

  return (
    <div className="grid gap-3 lg:grid-cols-[5.5rem_1fr] lg:items-start">
      <div className="frame relative aspect-[3/4] lg:order-2">
        <div
          ref={strip} className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]" tabIndex={images.length > 1 ? 0 : undefined}
          role="group" aria-label={`Fotos de ${name}`}
          onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {images.map((p, i) => (
            <div key={p} className="h-full w-full shrink-0 snap-center">
              <Photo path={p} alt={alt(i)} sizes="(min-width: 64rem) 42rem, 100vw" priority={i === 0} />
            </div>
          ))}
        </div>
        <button type="button" className="glass-pill absolute! bottom-4 right-4" onClick={zoom} aria-label="Ampliar foto"><Icon name="expand" /></button>
      </div>
      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto p-1 lg:order-1 lg:flex-col">
          {images.map((p, i) => (
            <button key={p} type="button" onClick={() => goTo(i)} aria-label={`Ver foto ${i + 1}`} aria-current={i === current}
              className="frame aspect-[3/4] w-16 shrink-0 opacity-60 outline-2 outline-offset-2 outline-transparent transition-opacity hover:opacity-100 aria-current:opacity-100 aria-current:outline-gold lg:w-full">
              <Photo path={p} alt="" sizes="88px" />
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} aria-label={`Foto ampliada de ${name}`} className={`glass-modal-overlay p-3! ${open ? "is-active" : ""}`}
        onClose={() => setOpen(false)} onClick={() => dialog.current?.close()}>
        {open && <img src={photoUrl(images[current]!, 1600)} alt={alt(current)} className="max-h-[94dvh] max-w-full rounded object-contain" />}
        <button type="button" className="glass-pill fixed! right-4 top-4" aria-label="Fechar"><Icon name="close" /></button>
      </dialog>
    </div>
  );
}
