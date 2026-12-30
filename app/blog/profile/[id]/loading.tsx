export default function Loading() {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-12 sm:px-6" aria-busy="true">
      <span className="sr-only">Loading posts</span>
      <div className="h-16 w-48 animate-pulse rounded-lg bg-foreground/10" />
      <div className="mt-20 space-y-8">
        {[0, 1, 2].map((key) => (
          <div key={key} className="h-28 animate-pulse rounded-lg bg-foreground/5" />
        ))}
      </div>
    </main>
  );
}
