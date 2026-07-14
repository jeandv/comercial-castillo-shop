import { titleFont } from '@/config/fonts';

interface Props {
  title: string;
  subtitle?: string;
  className?: string;
  id?: string;
}

export const Title = ({ title, subtitle, className, id }: Props) => {
  return (
    <div id={id} className={`mt-5 mb-10 scroll-mt-24 ${className} animate-fade-in`}>
      <div className="flex flex-col space-y-1">
        <h1 className={`${titleFont.className} antialiased text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl`}>
          {title}
        </h1>
        {subtitle && (
          <div className="flex items-center space-x-3">
            <span className="h-0.5 w-8 bg-primary-600 rounded-full" />
            <h3 className="text-md font-medium text-slate-500 uppercase tracking-widest italic">{subtitle}</h3>
          </div>
        )}
      </div>
    </div>
  );
};
