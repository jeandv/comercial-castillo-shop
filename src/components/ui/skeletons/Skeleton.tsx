import clsx from 'clsx';

interface Props {
  className?: string;
  circle?: boolean;
}

export const Skeleton = ({ className, circle = false }: Props) => {
  return (
    <div
      className={clsx(
        "relative overflow-hidden bg-slate-200",
        circle ? "rounded-full" : "rounded-md",
        className
      )}
    >
      {/* Shimmer overlay */}
      <div className="absolute inset-0 animate-shimmer" />
    </div>
  );
};
