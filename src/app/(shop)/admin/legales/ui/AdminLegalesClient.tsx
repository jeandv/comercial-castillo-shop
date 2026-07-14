"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IoAddOutline,
  IoBookOutline,
  IoChatboxEllipsesOutline,
  IoDocumentTextOutline,
  IoRemoveCircleOutline,
  IoSaveOutline,
} from "react-icons/io5";

import { saveFaq, updateContactSettings, updateLegalPage } from "@/actions";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import {
  contactSettingsSchema,
  faqBulkSchema,
  legalPageSchema,
  type ContactSettingsFormData,
  type FaqBulkFormData,
  type LegalPageFormData,
} from "@/lib/schemas/legal.schema";
import type { LegalPageSlug } from "@/lib/legal/legal-pages";
import { buildWhatsappUrl } from "@/lib/settings/system-settings";

type LegalPageInput = {
  id?: string;
  slug: LegalPageSlug;
  title: string;
  content: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  isPublished: boolean;
};

type FaqCategoryInput = {
  id: string;
  title: string;
  order: number;
  isPublished: boolean;
  items: {
    id: string;
    question: string;
    answer: string;
    order: number;
    isPublished: boolean;
  }[];
};

interface Props {
  legalPages: LegalPageInput[];
  faqCategories: FaqCategoryInput[];
  contactSettings: ContactSettingsFormData & { whatsappUrl: string };
}

type TabKey = "policies" | "faq" | "contact";

const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: "policies", label: "Políticas", icon: <IoDocumentTextOutline /> },
  { key: "faq", label: "FAQ", icon: <IoBookOutline /> },
  { key: "contact", label: "Contacto", icon: <IoChatboxEllipsesOutline /> },
];

export const AdminLegalesClient = ({
  legalPages,
  faqCategories,
  contactSettings,
}: Props) => {
  const [activeTab, setActiveTab] = useState<TabKey>("policies");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={clsx(
              "inline-flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-colors",
              activeTab === tab.key
                ? "border-primary-600 text-primary-700"
                : "border-transparent text-slate-500 hover:text-slate-900",
            )}
          >
            <span className="text-lg">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "policies" && <PoliciesTab legalPages={legalPages} />}
      {activeTab === "faq" && <FaqTab faqCategories={faqCategories} />}
      {activeTab === "contact" && <ContactSettingsTab contactSettings={contactSettings} />}
    </div>
  );
};

const PoliciesTab = ({ legalPages }: { legalPages: LegalPageInput[] }) => {
  const [selectedSlug, setSelectedSlug] = useState<LegalPageSlug>(legalPages[0].slug);
  const [status, setStatus] = useState("");
  const selectedPage = useMemo(
    () => legalPages.find((page) => page.slug === selectedSlug) ?? legalPages[0],
    [legalPages, selectedSlug],
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LegalPageFormData>({
    resolver: zodResolver(legalPageSchema),
    mode: "onSubmit",
    values: {
      slug: selectedPage.slug,
      title: selectedPage.title,
      content: selectedPage.content,
      metaTitle: selectedPage.metaTitle ?? "",
      metaDescription: selectedPage.metaDescription ?? "",
      isPublished: selectedPage.isPublished,
    },
  });

  const onSelectPage = (slug: LegalPageSlug) => {
    const page = legalPages.find((item) => item.slug === slug) ?? legalPages[0];
    setSelectedSlug(slug);
    setStatus("");
    reset({
      slug: page.slug,
      title: page.title,
      content: page.content,
      metaTitle: page.metaTitle ?? "",
      metaDescription: page.metaDescription ?? "",
      isPublished: page.isPublished,
    });
  };

  const onSubmit = async (data: LegalPageFormData) => {
    setStatus("");
    const result = await updateLegalPage(data);
    setStatus(result.message ?? (result.ok ? "Guardado" : "Error al guardar"));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-md border border-slate-100 shadow-premium p-6 space-y-6">
      <div className="grid gap-4 md:grid-cols-[280px_1fr]">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Política
          </label>
          <select
            value={selectedSlug}
            onChange={(event) => onSelectPage(event.target.value as LegalPageSlug)}
            className="w-full rounded-md border border-slate-200 bg-slate-50 p-3 text-sm font-bold outline-none focus:border-primary-300 focus:ring-4 focus:ring-primary-50"
          >
            {legalPages.map((page) => (
              <option key={page.slug} value={page.slug}>
                {page.title}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <label className="inline-flex items-center gap-3 rounded-md border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700">
            <input type="checkbox" className="h-4 w-4 accent-primary-600" {...register("isPublished")} />
            Publicada
          </label>
        </div>
      </div>

      <input type="hidden" {...register("slug")} />

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Titulo" error={errors.title?.message}>
          <input className="admin-input" {...register("title")} />
        </Field>
        <Field label="Meta titulo" error={errors.metaTitle?.message}>
          <input className="admin-input" {...register("metaTitle")} />
        </Field>
      </div>

      <Field label="Meta descripción" error={errors.metaDescription?.message}>
        <input className="admin-input" {...register("metaDescription")} />
      </Field>

      <Field label="Contenido" error={errors.content?.message}>
        <RichTextEditor
          value={watch("content")}
          onChange={(content) => setValue("content", content, { shouldDirty: true })}
          placeholder="Escribe el contenido legal..."
        />
      </Field>

      <FormFooter status={status} isSubmitting={isSubmitting} label="Guardar política" />
    </form>
  );
};

const FaqTab = ({ faqCategories }: { faqCategories: FaqCategoryInput[] }) => {
  const [status, setStatus] = useState("");
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FaqBulkFormData>({
    resolver: zodResolver(faqBulkSchema),
    defaultValues: {
      categories: faqCategories.map((category, categoryIndex) => ({
        id: category.id,
        title: category.title,
        order: category.order ?? categoryIndex,
        isPublished: category.isPublished,
        items: category.items.map((item, itemIndex) => ({
          id: item.id,
          question: item.question,
          answer: item.answer,
          order: item.order ?? itemIndex,
          isPublished: item.isPublished,
        })),
      })),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "categories",
  });

  const onSubmit = async (data: FaqBulkFormData) => {
    setStatus("");
    const result = await saveFaq(data);
    setStatus(result.message ?? (result.ok ? "Guardado" : "Error al guardar"));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {fields.map((field, categoryIndex) => (
        <FaqCategoryEditor
          key={field.id}
          categoryIndex={categoryIndex}
          control={control}
          register={register}
          removeCategory={() => remove(categoryIndex)}
          error={errors.categories?.[categoryIndex]?.title?.message}
        />
      ))}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() =>
            append({
              title: "Nueva categoría",
              order: fields.length,
              isPublished: true,
              items: [],
            })
          }
          className="inline-flex items-center rounded-md border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <IoAddOutline className="mr-2 h-5 w-5" />
          Agregar categoría
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-primary inline-flex items-center px-5 py-3">
          <IoSaveOutline className="mr-2 h-5 w-5" />
          {isSubmitting ? "Guardando..." : "Guardar FAQ"}
        </button>
      </div>
      {status && <p className="text-sm font-bold text-slate-600">{status}</p>}
    </form>
  );
};

const FaqCategoryEditor = ({
  categoryIndex,
  control,
  register,
  removeCategory,
  error,
}: {
  categoryIndex: number;
  control: any;
  register: any;
  removeCategory: () => void;
  error?: string;
}) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `categories.${categoryIndex}.items`,
  });

  return (
    <div className="rounded-md border border-slate-100 bg-white p-5 shadow-premium space-y-5">
      <div className="grid gap-4 md:grid-cols-[1fr_110px_auto_auto]">
        <Field label="Categoría" error={error}>
          <input className="admin-input" {...register(`categories.${categoryIndex}.title`)} />
        </Field>
        <Field label="Orden">
          <input type="number" min={0} className="admin-input" {...register(`categories.${categoryIndex}.order`)} />
        </Field>
        <label className="flex items-center gap-2 pt-7 text-sm font-bold text-slate-700">
          <input type="checkbox" className="h-4 w-4 accent-primary-600" {...register(`categories.${categoryIndex}.isPublished`)} />
          Publicar
        </label>
        <button
          type="button"
          onClick={removeCategory}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-md border border-red-100 px-3 text-sm font-bold text-red-600 hover:bg-red-50"
        >
          Quitar
        </button>
      </div>

      <div className="space-y-4">
        {fields.map((field, itemIndex) => (
          <div key={field.id} className="rounded-md border border-slate-100 bg-slate-50/60 p-4 space-y-3">
            <div className="grid gap-3 md:grid-cols-[1fr_90px_auto]">
              <Field label="Pregunta">
                <input className="admin-input bg-white" {...register(`categories.${categoryIndex}.items.${itemIndex}.question`)} />
              </Field>
              <Field label="Orden">
                <input type="number" min={0} className="admin-input bg-white" {...register(`categories.${categoryIndex}.items.${itemIndex}.order`)} />
              </Field>
              <label className="flex items-center gap-2 pt-7 text-sm font-bold text-slate-700">
                <input type="checkbox" className="h-4 w-4 accent-primary-600" {...register(`categories.${categoryIndex}.items.${itemIndex}.isPublished`)} />
                Publicar
              </label>
            </div>
            <Field label="Respuesta">
              <textarea rows={4} className="admin-input bg-white" {...register(`categories.${categoryIndex}.items.${itemIndex}.answer`)} />
            </Field>
            <button
              type="button"
              onClick={() => remove(itemIndex)}
              className="inline-flex items-center text-sm font-bold text-red-600 hover:text-red-700"
            >
              <IoRemoveCircleOutline className="mr-2 h-5 w-5" />
              Quitar pregunta
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() =>
          append({
            question: "",
            answer: "",
            order: fields.length,
            isPublished: true,
          })
        }
        className="inline-flex items-center rounded-md border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
      >
        <IoAddOutline className="mr-2 h-5 w-5" />
        Agregar pregunta
      </button>
    </div>
  );
};

const ContactSettingsTab = ({
  contactSettings,
}: {
  contactSettings: ContactSettingsFormData & { whatsappUrl: string };
}) => {
  const [status, setStatus] = useState("");
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ContactSettingsFormData>({
    resolver: zodResolver(contactSettingsSchema),
    defaultValues: contactSettings,
  });

  const whatsappUrl = buildWhatsappUrl(
    watch("contactWhatsappPhone"),
    watch("contactWhatsappMessage"),
  );

  const onSubmit = async (data: ContactSettingsFormData) => {
    setStatus("");
    const result = await updateContactSettings(data);
    setStatus(result.message ?? (result.ok ? "Guardado" : "Error al guardar"));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-md border border-slate-100 shadow-premium p-6 space-y-5">
      <Field label="Correo destino" error={errors.contactEmail?.message}>
        <input type="email" className="admin-input" {...register("contactEmail")} />
      </Field>
      <Field label="Teléfono WhatsApp" error={errors.contactWhatsappPhone?.message}>
        <input className="admin-input" placeholder="584120000000" {...register("contactWhatsappPhone")} />
      </Field>
      <Field label="Mensaje predeterminado" error={errors.contactWhatsappMessage?.message}>
        <textarea rows={3} className="admin-input" {...register("contactWhatsappMessage")} />
      </Field>

      {whatsappUrl && (
        <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex text-sm font-bold text-primary-700 hover:text-primary-800">
          Probar enlace de WhatsApp
        </a>
      )}

      <FormFooter status={status} isSubmitting={isSubmitting} label="Guardar contacto" />
    </form>
  );
};

const Field = ({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) => (
  <label className="block space-y-2">
    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">{label}</span>
    {children}
    {error && <span className="block text-xs font-bold text-red-600">{error}</span>}
  </label>
);

const FormFooter = ({
  status,
  isSubmitting,
  label,
}: {
  status: string;
  isSubmitting: boolean;
  label: string;
}) => (
  <div className="flex flex-wrap items-center gap-4">
    <button type="submit" disabled={isSubmitting} className="btn-primary inline-flex items-center px-5 py-3">
      <IoSaveOutline className="mr-2 h-5 w-5" />
      {isSubmitting ? "Guardando..." : label}
    </button>
    {status && <p className="text-sm font-bold text-slate-600">{status}</p>}
  </div>
);
