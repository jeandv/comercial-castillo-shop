import { Skeleton } from "./Skeleton";

export const ProductDetailSkeleton = () => {
  return (
    <div className="mb-20 grid grid-cols-1 md:grid-cols-3 gap-3 animate-fade-in">
      {/* Slideshow Skeleton */}
      <div className="col-span-1 md:col-span-2">
        <Skeleton className="aspect-square md:aspect-video w-full rounded-md" />
        <div className="flex space-x-2 mt-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="w-20 h-20 flex-shrink-0" />
          ))}
        </div>
      </div>

      {/* Details Skeleton */}
      <div className="col-span-1 px-5 space-y-6">
        <div>
          <Skeleton className="h-8 w-3/4 mb-2" />
          <Skeleton className="h-6 w-1/4" />
        </div>

        <div className="space-y-4">
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-12 w-full rounded-md" />
        </div>

        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  );
};
