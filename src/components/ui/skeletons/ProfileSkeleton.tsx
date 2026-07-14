import { Skeleton } from "./Skeleton";

export const ProfileSkeleton = () => {
  return (
    <div className="bg-slate-50 min-h-screen pt-8 pb-20 animate-fade-in">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title area */}
        <div className="mb-8">
          <Skeleton className="h-10 w-48 mb-2 rounded-md" />
          <Skeleton className="h-5 w-80 rounded-md" />
        </div>

        {/* Profile Content Grid */}
        <div className="mt-8 space-y-6">
          {/* Card: Personal info */}
          <div className="bg-white rounded-3xl shadow-premium border border-slate-100 overflow-hidden">
            <div className="p-8">
              <Skeleton className="h-6 w-48 mb-6 rounded" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <Skeleton className="h-4 w-24 rounded" />
                  <Skeleton className="h-12 w-full rounded-md" />
                </div>
                <div className="space-y-4">
                  <Skeleton className="h-4 w-24 rounded" />
                  <Skeleton className="h-12 w-full rounded-md" />
                </div>
              </div>
              <Skeleton className="h-12 w-32 mt-8 rounded-md" />
            </div>
          </div>

          {/* Card: Address */}
          <div className="bg-white rounded-3xl shadow-premium border border-slate-100 overflow-hidden">
            <div className="p-8">
              <Skeleton className="h-6 w-48 mb-6 rounded" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-24 rounded" />
                    <Skeleton className="h-12 w-full rounded-md" />
                  </div>
                ))}
              </div>
              <Skeleton className="h-12 w-40 mt-8 rounded-md" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
