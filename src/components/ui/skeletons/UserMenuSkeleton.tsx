import { Skeleton } from "./Skeleton";

export const TopMenuUserSkeleton = () => {
  return (
    <div className="hidden sm:flex items-center px-2 py-1 rounded-md">
      <Skeleton circle className="w-6 h-6" />
      <div className="ml-2 flex flex-col space-y-1">
        <Skeleton className="w-12 h-2" />
        <Skeleton className="w-16 h-3" />
      </div>
    </div>
  );
};

export const SidebarUserSkeleton = () => {
  return (
    <div className="px-3 space-y-4">
      {/* User Card Skeleton */}
      <div className="p-4 rounded-md bg-slate-50 border border-slate-100">
        <div className="flex items-center gap-3">
          <Skeleton circle className="w-12 h-12" />
          <div className="flex flex-col space-y-2">
            <Skeleton className="w-24 h-4" />
            <Skeleton className="w-32 h-3" />
          </div>
        </div>
      </div>

      {/* Menu Items Skeletons */}
      <div className="space-y-1">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center p-3">
            <Skeleton circle className="w-6 h-6" />
            <Skeleton className="ml-4 w-28 h-4" />
          </div>
        ))}
      </div>
    </div>
  );
};
