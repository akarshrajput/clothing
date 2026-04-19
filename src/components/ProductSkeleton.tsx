export default function ProductSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[3/4] rounded-xl bg-surface-lighter skeleton" />
      <div className="mt-3 space-y-2">
        <div className="h-4 bg-surface-lighter rounded w-3/4 skeleton" />
        <div className="h-4 bg-surface-lighter rounded w-1/3 skeleton" />
        <div className="flex gap-1 mt-2">
          <div className="w-3.5 h-3.5 rounded-full bg-surface-lighter skeleton" />
          <div className="w-3.5 h-3.5 rounded-full bg-surface-lighter skeleton" />
        </div>
      </div>
    </div>
  );
}
