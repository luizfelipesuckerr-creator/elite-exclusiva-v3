import Link from "next/link";

export function Logo({ large = false }: { large?: boolean }) {
  return (
    <Link href="/" aria-label="Elite Exclusiva, página inicial" className="inline-flex min-h-11 flex-col justify-center leading-none">
      <span className={`font-display uppercase tracking-[0.2em] ${large ? "text-4xl" : "text-[1.45rem]"}`}>Elite</span>
      <span className={`mt-1 text-gold-light uppercase ${large ? "text-[0.8rem] tracking-[0.5em]" : "text-[0.6rem] tracking-[0.38em]"}`}>Exclusiva</span>
    </Link>
  );
}
