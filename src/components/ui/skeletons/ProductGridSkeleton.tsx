import { Skeleton } from "./Skeleton";

export const ProductGridItemSkeleton = () => {
  return (
    <div className="bg-white rounded-md overflow-hidden border border-slate-100 flex flex-col h-full">
      {/* Image Container Skeleton */}
      <div className="relative aspect-[4/5] overflow-hidden bg-white p-2">
        <Skeleton className="h-full w-full rounded-md" />
      </div>

      {/* Info Container Skeleton */}
      <div className="p-4 flex flex-col flex-grow bg-white border-t border-slate-50">
        <div className="mb-1">
          {/* Mock title: exactly two lines */}
          <div className="space-y-1">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>

        <div className="mt-auto pt-2 space-y-3">
          <div className="flex flex-col">
            <Skeleton className="h-8 w-1/3 mb-2" />
            <div className="flex items-center">
              <Skeleton circle className="w-2 h-2 mr-2" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProductGridSkeleton = () => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 mb-10 gap-x-2 gap-y-6 sm:gap-x-6 sm:gap-y-10">
      {Array.from({ length: 9 }).map((_, i) => (
        <ProductGridItemSkeleton key={i} />
      ))}
    </div>
  );
};
