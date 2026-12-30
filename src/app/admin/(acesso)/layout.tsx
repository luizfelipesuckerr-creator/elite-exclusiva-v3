export default function AccessLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center px-5 py-12">
      <div className="w-full max-w-md">
        <p className="mb-8 text-center leading-none"><span className="font-display text-3xl uppercase tracking-[0.2em]">Elite</span><span className="mt-1.5 block text-[0.7rem] uppercase tracking-[0.42em] text-[#7a5c1f]">Exclusiva</span></p>
        <div className="caixa">{children}</div>
      </div>
    </main>
  );
}
