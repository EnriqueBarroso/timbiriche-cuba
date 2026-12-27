export default function Loading() {
  return (
    <div className="min-h-screen bg-white" role="status" aria-label="Cargando">
      <div className="h-72 animate-pulse bg-gray-200 md:h-[340px]" />
      <div className="mx-auto max-w-[1600px] px-4 pt-8 md:px-8">
        <div className="h-11 max-w-xl animate-pulse rounded-lg bg-gray-100" />
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-lg bg-gray-100" />
          ))}
        </div>
      </div>
    </div>
  );
}
