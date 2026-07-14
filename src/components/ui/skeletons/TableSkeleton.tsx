import { Skeleton } from "./Skeleton";

export const TableSkeleton = () => {
  return (
    <div className="bg-white rounded-md shadow-premium border border-slate-100 overflow-hidden mb-10">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/50">
            <tr>
              {Array.from({ length: 7 }).map((_, i) => (
                <th key={i} className="px-6 py-4">
                  <Skeleton className="h-3 w-16" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                <td className="px-6 py-5">
                  <Skeleton className="h-4 w-12" />
                </td>
                <td className="px-6 py-5">
                  <Skeleton className="h-4 w-20" />
                </td>
                <td className="px-6 py-5">
                  <Skeleton className="h-4 w-32 mb-1" />
                  <Skeleton className="h-3 w-16" />
                </td>
                <td className="px-6 py-5">
                  <Skeleton className="h-4 w-40" />
                </td>
                <td className="px-6 py-5">
                  <Skeleton className="h-8 w-24 rounded-full" />
                </td>
                <td className="px-6 py-5">
                  <Skeleton className="h-8 w-24 rounded-full" />
                </td>
                <td className="px-6 py-5">
                  <Skeleton className="h-4 w-16" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
