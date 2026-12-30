export function PageHeader({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <header className="wrap grid gap-5 pb-10 pt-28 md:pb-14 lg:pt-44">
      <h1 className="title">{title}</h1>
      {text && <p className="lead">{text}</p>}
      {children}
    </header>
  );
}
