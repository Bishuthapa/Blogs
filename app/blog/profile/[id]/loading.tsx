export default function Loading() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-32 sm:px-6 lg:px-8" aria-busy="true">
      <span className="sr-only">Loading posts</span>
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <div key={key} className="h-64 rounded-2xl border opacity-40 animate-pulse" />
        ))}
      </div>
    </main>
  );
}
