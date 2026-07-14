import Link from "next/link";
import type { CSSProperties } from "react";
import {
  IoArrowForwardOutline,
  IoChatboxEllipsesOutline,
  IoDocumentTextOutline,
  IoHelpCircleOutline,
  IoRefreshCircleOutline,
  IoShieldCheckmarkOutline,
} from "react-icons/io5";

const supportLinks = [
  {
    title: "Políticas de envío",
    href: "/politicas-envio",
    icon: IoShieldCheckmarkOutline,
  },
  {
    title: "Términos y condiciones",
    href: "/terminos-condiciones",
    icon: IoDocumentTextOutline,
  },
  {
    title: "Política y privacidad",
    href: "/politica-privacidad",
    icon: IoRefreshCircleOutline,
  },
  {
    title: "FAQ",
    href: "/faq",
    icon: IoHelpCircleOutline,
  },
  {
    title: "Contactanos",
    href: "/contact",
    icon: IoChatboxEllipsesOutline,
  },
];

export const HomeSupportLinks = () => {
  return (
    <section className="mt-14 mb-4 rounded-md border border-slate-100 bg-slate-50/70 p-5 sm:p-6">
      <div className="mb-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary-600">
          Terminos y condiciones
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {supportLinks.map((item, index) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="motion-card motion-list-item group flex min-h-[150px] flex-col items-center justify-between rounded-md border border-slate-200 bg-white p-5 text-center shadow-sm hover:border-primary-200"
              style={{ "--motion-delay": `${index * 35}ms` } as CSSProperties}
            >
              <div>
                <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-md bg-primary-50 text-primary-700 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-emil)] group-hover:bg-primary-600 group-hover:text-white group-hover:scale-105">
                  <Icon className="h-8 w-8" />
                </span>
                <h3 className="text-sm font-extrabold text-slate-900">
                  {item.title}
                </h3>
              </div>
              <span className="mt-5 inline-flex items-center rounded-md bg-slate-50 px-3 py-2 text-xs font-bold text-primary-600 transition-colors duration-150 ease-[var(--ease-out-emil)] group-hover:bg-primary-50">
                Ver más
                <IoArrowForwardOutline className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
