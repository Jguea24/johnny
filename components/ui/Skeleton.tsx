export function CatalogSkeleton() {
  return (
    <div aria-busy="true" aria-label="Cargando" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((card) => (
        <div key={card}>
          <div className="skeleton aspect-video" />
          <div className="skeleton mt-5 h-6 w-3/4" />
          <div className="skeleton mt-3 h-20" />
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <main aria-busy="true" aria-label="Cargando" className="mx-auto min-h-screen max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="skeleton aspect-video" />
      <div className="skeleton mt-10 h-12 w-3/4" />
      <div className="skeleton mt-5 h-28" />
    </main>
  );
}

export function HeroSkeleton() {
  return (
    <div aria-busy="true" aria-label="Cargando" className="page-container grid min-h-[min(calc(100svh-4rem),43rem)] content-center gap-8 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-12">
      <div>
        <div className="skeleton h-32" />
        <div className="skeleton mt-5 h-24" />
        <div className="skeleton mt-8 h-12 w-44" />
      </div>
      <div className="skeleton aspect-[4/3]" />
    </div>
  );
}
