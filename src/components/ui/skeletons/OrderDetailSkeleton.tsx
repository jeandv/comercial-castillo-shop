import { Skeleton } from "./Skeleton";

export const OrderDetailSkeleton = () => {
  return (
    <div className="flex justify-center items-center mb-72 px-10 sm:px-0 animate-fade-in">
      <div className="flex flex-col w-[1000px]">
        {/* Title Skeleton */}
        <Skeleton className="h-10 w-64 mb-6 rounded-md" />

        {/* Timeline Skeleton */}
        <Skeleton className="h-20 w-full mb-8 rounded-md" />

        {/* Admin status updater skeleton (optional match) */}
        <div className="mb-6">
          <Skeleton className="h-12 w-full rounded-md" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
          {/* Left Column: Items */}
          <div className="flex flex-col mt-5">
            {/* Payment Status Badge Skeleton */}
            <Skeleton className="h-12 w-full mb-6 rounded-md" />

            {/* Item Rows */}
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex mb-5">
                <Skeleton className="w-[100px] h-[100px] mr-5 rounded-md flex-shrink-0" />
                <div className="flex-grow flex flex-col justify-center space-y-2">
                  <Skeleton className="h-4 w-3/4 rounded" />
                  <Skeleton className="h-3 w-1/2 rounded" />
                  <Skeleton className="h-4 w-1/4 rounded" />
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Address & Summary */}
          <div className="bg-white rounded-md shadow-premium border border-slate-100 p-7 h-fit">
            <Skeleton className="h-6 w-48 mb-6 rounded" />

            <div className="space-y-2 mb-10">
              <Skeleton className="h-5 w-32 rounded" />
              <Skeleton className="h-4 w-56 rounded" />
              <Skeleton className="h-4 w-40 rounded" />
              <Skeleton className="h-4 w-48 rounded" />
            </div>

            <div className="w-full h-0.5 bg-slate-100 mb-10" />

            <Skeleton className="h-6 w-40 mb-6 rounded" />

            <div className="grid grid-cols-2 gap-y-4">
              <Skeleton className="h-4 w-24 rounded" />
              <Skeleton className="h-4 w-16 justify-self-end rounded" />
              <Skeleton className="h-4 w-20 rounded" />
              <Skeleton className="h-4 w-24 justify-self-end rounded" />
              <Skeleton className="h-4 w-28 rounded" />
              <Skeleton className="h-4 w-20 justify-self-end rounded" />

              <Skeleton className="h-8 w-24 mt-4 rounded" />
              <Skeleton className="h-8 w-28 mt-4 justify-self-end rounded" />
            </div>

            <Skeleton className="h-14 w-full mt-8 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
};
