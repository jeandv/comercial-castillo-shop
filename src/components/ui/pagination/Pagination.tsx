"use client";

import { generatePaginationNumbers } from "@/utils";
import clsx from "clsx";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MouseEvent, useMemo, useTransition } from "react";
import { IoChevronBackOutline, IoChevronForwardOutline } from "react-icons/io5";

interface Props {
  totalPages: number;
  scrollTargetId?: string;
}

export const Pagination = ({ totalPages, scrollTargetId }: Props) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const paramsString = searchParams.toString();
  const pageString = searchParams.get("page") ?? "1";
  const parsedPage = Number(pageString);
  const currentPage =
    Number.isFinite(parsedPage) && parsedPage > 0
      ? Math.min(parsedPage, totalPages)
      : 1;

  const allPages = useMemo(
    () => generatePaginationNumbers(currentPage, totalPages),
    [currentPage, totalPages],
  );

  const createPageUrl = useMemo(() => {
    return (pageNumber: number | string) => {
      const params = new URLSearchParams(paramsString);

      if (pageNumber === "...") {
        return paramsString ? `${pathname}?${paramsString}` : pathname;
      }

      const targetPage = Number(pageNumber);

      if (
        !Number.isFinite(targetPage) ||
        targetPage < 1 ||
        targetPage > totalPages
      ) {
        return paramsString ? `${pathname}?${paramsString}` : pathname;
      }

      if (targetPage === 1) {
        params.delete("page");
      } else {
        params.set("page", targetPage.toString());
      }

      const query = params.toString();
      return query ? `${pathname}?${query}` : pathname;
    };
  }, [paramsString, pathname, totalPages]);

  if (totalPages <= 1) {
    return null;
  }

  const isPrevDisabled = currentPage <= 1;
  const isNextDisabled = currentPage >= totalPages;
  const currentUrl = paramsString ? `${pathname}?${paramsString}` : pathname;

  const scrollToTarget = () => {
    if (!scrollTargetId) {
      return;
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById(scrollTargetId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    });
  };

  const navigateToPage = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
    disabled?: boolean,
  ) => {
    if (
      disabled ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();

    if (event.detail > 0) {
      event.currentTarget.blur();
    }

    if (href === currentUrl) {
      scrollToTarget();
      return;
    }

    startTransition(() => {
      router.push(href, { scroll: false });
      scrollToTarget();
    });
  };

  const preventMouseFocus = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
    }
  };

  return (
    <div className="flex justify-center mt-12 mb-6">
      <nav aria-label="Navegacion de paginas">
        <ul
          className={clsx(
            "flex items-center gap-1 rounded-xl border border-slate-200 bg-white/90 p-1 shadow-sm",
            isPending && "pointer-events-none opacity-80",
          )}
        >
          <li>
            <Link
              href={createPageUrl(currentPage - 1)}
              scroll={false}
              aria-disabled={isPrevDisabled}
              aria-label="Pagina anterior"
              tabIndex={isPrevDisabled ? -1 : undefined}
              prefetch={!isPrevDisabled}
              onMouseDown={preventMouseFocus}
              onClick={(event) =>
                navigateToPage(
                  event,
                  createPageUrl(currentPage - 1),
                  isPrevDisabled,
                )
              }
              className={clsx(
                "flex h-10 w-10 items-center justify-center rounded-lg border font-medium text-sm transition-colors duration-150",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2",
                isPrevDisabled
                  ? "cursor-not-allowed border-transparent text-slate-300"
                  : "border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-950 active:scale-95",
              )}
            >
              <IoChevronBackOutline size={18} />
            </Link>
          </li>

          {allPages.map((page, index) => (
            <li key={`${page}-${index}`}>
              {page === "..." ? (
                <span className="flex h-10 w-10 items-center justify-center text-slate-400 text-sm select-none">
                  &hellip;
                </span>
              ) : (
                <Link
                  href={createPageUrl(page)}
                  scroll={false}
                  aria-current={page === currentPage ? "page" : undefined}
                  aria-label={`Pagina ${page}`}
                  prefetch={Math.abs(Number(page) - currentPage) <= 1}
                  onMouseDown={preventMouseFocus}
                  onClick={(event) =>
                    navigateToPage(
                      event,
                      createPageUrl(page),
                      page === currentPage,
                    )
                  }
                  className={clsx(
                    "flex h-10 w-10 items-center justify-center rounded-lg border font-medium text-sm transition-colors duration-150",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2",
                    page === currentPage
                      ? "border-slate-950 bg-slate-950 text-white shadow-sm"
                      : "border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-950 active:scale-95",
                  )}
                >
                  {page}
                </Link>
              )}
            </li>
          ))}

          <li>
            <Link
              href={createPageUrl(currentPage + 1)}
              scroll={false}
              aria-disabled={isNextDisabled}
              aria-label="Pagina siguiente"
              tabIndex={isNextDisabled ? -1 : undefined}
              prefetch={!isNextDisabled}
              onMouseDown={preventMouseFocus}
              onClick={(event) =>
                navigateToPage(
                  event,
                  createPageUrl(currentPage + 1),
                  isNextDisabled,
                )
              }
              className={clsx(
                "flex h-10 w-10 items-center justify-center rounded-lg border font-medium text-sm transition-colors duration-150",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2",
                isNextDisabled
                  ? "cursor-not-allowed border-transparent text-slate-300"
                  : "border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-950 active:scale-95",
              )}
            >
              <IoChevronForwardOutline size={18} />
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
};
