"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="wrap grid min-h-[70vh] content-center justify-items-start gap-6 py-28">
      <h1 className="title">Não conseguimos abrir esta página</h1>
      <p className="lead">Verifique sua conexão e tente de novo.</p>
      <button onClick={reset} className="glass-btn glass-btn--primary glass-btn--auto">Tentar de novo</button>
    </main>
  );
}
