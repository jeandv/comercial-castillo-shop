import { notFound } from "next/navigation";

import { getLegalPageBySlug } from "@/actions";
import { Title } from "@/components";
import { sanitizeRichTextHtml } from "@/lib/security/sanitize-html";

export const PublicLegalPage = async ({ slug }: { slug: string }) => {
  const page = await getLegalPageBySlug(slug, true);

  if (!page) {
    notFound();
  }

  return (
    <>
      <Title title={page.title} subtitle="Informacion importante" />
      <article className="mx-auto w-full rounded-md border border-slate-100 bg-white p-6 shadow-premium md:p-8">
        <div
          className="description-content text-slate-700"
          dangerouslySetInnerHTML={{
            __html: sanitizeRichTextHtml(page.content),
          }}
        />
      </article>
    </>
  );
};
