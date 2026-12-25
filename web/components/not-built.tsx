export function NotBuilt({ title, children }: { title: string; children: string }) {
  return (
    <>
      <h1>{title}</h1>
      <p className="card">Not built yet. {children}</p>
    </>
  );
}
