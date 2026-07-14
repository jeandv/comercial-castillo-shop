"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import clsx from "clsx";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IoAddOutline,
  IoCloudUploadOutline,
  IoEyeOffOutline,
  IoEyeOutline,
  IoLinkOutline,
  IoLogoFacebook,
  IoLogoInstagram,
  IoLogoTiktok,
  IoLogoWhatsapp,
  IoMenuOutline,
  IoPencilOutline,
  IoRefreshOutline,
  IoSaveOutline,
  IoShareSocialOutline,
  IoTrashOutline,
} from "react-icons/io5";
import {
  createUpdateFooterLink,
  createUpdateFooterSocialLink,
  deleteFooterLink,
  deleteFooterSocialLink,
  saveFooterSettings,
  updateFooterSection,
  updateFooterLinksOrder,
  updateFooterSectionsOrder,
  updateFooterSocialLinksOrder,
} from "@/actions";
import {
  footerSettingsSchema,
  type FooterSettingsFormData,
} from "@/lib/schemas/footer.schema";
import {
  FOOTER_LINK_TYPE_LABELS,
  FOOTER_SOCIAL_PLATFORM_LABELS,
} from "@/lib/footer/footer-config";
import {
  DndContext,
  DraggableAttributes,
  DraggableSyntheticListeners,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useUIStore } from "@/store";
import { ConfirmationModal } from "@/components/ui/modal/ConfirmationModal";
import {
  useAdminFooterQuery,
  useInvalidateAdminFooter,
  type AdminFooterLegalItem,
  type AdminFooterLink,
  type AdminFooterLinkType,
  type AdminFooterOptionItem,
  type AdminFooterQueryData,
  type AdminFooterSection,
  type AdminFooterSectionKey,
  type AdminFooterSocialLink,
  type AdminFooterSocialPlatform,
} from "@/hooks/useAdminFooterQuery";

type SectionKey = AdminFooterSectionKey;
type LinkType = AdminFooterLinkType;
type SocialPlatform = AdminFooterSocialPlatform;
type FooterLink = AdminFooterLink;
type FooterSection = AdminFooterSection;
type FooterSocialLink = AdminFooterSocialLink;
type OptionItem = AdminFooterOptionItem;
type LegalItem = AdminFooterLegalItem;

type Props = AdminFooterQueryData;

type TabKey = "general" | "sections" | "links" | "social" | "preview";

const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: "general", label: "General", icon: <IoSaveOutline /> },
  { key: "sections", label: "Secciones", icon: <IoEyeOutline /> },
  { key: "links", label: "Enlaces", icon: <IoLinkOutline /> },
  { key: "social", label: "Redes", icon: <IoShareSocialOutline /> },
  { key: "preview", label: "Preview", icon: <IoEyeOutline /> },
];

const emptyLinkDraft = (sectionId: string): LinkDraft => ({
  sectionId,
  label: "",
  type: "INTERNAL",
  href: "/",
  referenceId: "",
  order: 0,
  isActive: true,
  opensInNewTab: false,
});

type LinkDraft = {
  id?: string;
  sectionId: string;
  label: string;
  type: LinkType;
  href: string;
  referenceId: string;
  order: number;
  isActive: boolean;
  opensInNewTab: boolean;
};

type SocialDraft = {
  id?: string;
  platform: SocialPlatform;
  label: string;
  href: string;
  iconUrl?: string | null;
  order: number;
  isActive: boolean;
  opensInNewTab: boolean;
};

const emptySocialDraft: SocialDraft = {
  platform: "INSTAGRAM",
  label: "Instagram",
  href: "https://instagram.com/",
  order: 0,
  isActive: true,
  opensInNewTab: true,
};

export const AdminFooterClient = ({
  settings,
  sections,
  socialLinks,
  categories,
  brands,
  legalPages,
  socialPlatformLabels,
}: Props) => {
  const [activeTab, setActiveTab] = useState<TabKey>("general");
  const footerQuery = useAdminFooterQuery({
    settings,
    sections,
    socialLinks,
    categories,
    brands,
    legalPages,
    socialPlatformLabels,
  });
  const data = footerQuery.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={clsx(
              "inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition-colors",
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

      {activeTab === "general" && <GeneralTab settings={data.settings} />}
      {activeTab === "sections" && <SectionsTab sections={data.sections} />}
      {activeTab === "links" && (
        <LinksTab
          sections={data.sections}
          categories={data.categories}
          brands={data.brands}
          legalPages={data.legalPages}
        />
      )}
      {activeTab === "social" && (
        <SocialTab
          socialLinks={data.socialLinks}
          socialPlatformLabels={data.socialPlatformLabels}
        />
      )}
      {activeTab === "preview" && (
        <PreviewTab
          settings={data.settings}
          sections={data.sections}
          socialLinks={data.socialLinks}
        />
      )}
    </div>
  );
};

const GeneralTab = ({ settings }: { settings: FooterSettingsFormData }) => {
  const [status, setStatus] = useState("");
  const invalidateFooter = useInvalidateAdminFooter();
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);
  const showNotification = useUIStore((state) => state.showNotification);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FooterSettingsFormData>({
    resolver: zodResolver(footerSettingsSchema),
    defaultValues: settings,
  });

  const onSubmit = async (data: FooterSettingsFormData) => {
    setStatus("");
    setAdminProcessing("loading");
    const result = await saveFooterSettings(data);
    setStatus(result.message ?? (result.ok ? "Guardado" : "Error al guardar"));
    setAdminProcessing(result.ok ? "success" : "error");
    showNotification(
      result.message ?? (result.ok ? "Configuración actualizada" : "No se pudo guardar"),
      result.ok ? "success" : "error",
    );
    if (result.ok) invalidateFooter();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-md border border-slate-100 bg-white p-6 shadow-premium space-y-5"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nombre de tienda" error={errors.brandName?.message}>
          <input className="admin-input" {...register("brandName")} />
        </Field>
        <Field label="Título contacto" error={errors.contactHeading?.message}>
          <input className="admin-input" {...register("contactHeading")} />
        </Field>
      </div>

      <Field label="Descripción" error={errors.brandDescription?.message}>
        <textarea rows={3} className="admin-input" {...register("brandDescription")} />
      </Field>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Copyright" error={errors.copyrightText?.message}>
          <input className="admin-input" {...register("copyrightText")} />
        </Field>
        <Field label="Crédito inferior" error={errors.developerCredit?.message}>
          <input className="admin-input" {...register("developerCredit")} />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Dirección" error={errors.contactAddress?.message}>
          <input className="admin-input" {...register("contactAddress")} />
        </Field>
        <Field label="Horario" error={errors.contactSchedule?.message}>
          <input className="admin-input" {...register("contactSchedule")} />
        </Field>
      </div>

      <FormStatus status={status} isSubmitting={isSubmitting} label="Guardar general" />
    </form>
  );
};

const SectionsTab = ({ sections }: { sections: FooterSection[] }) => {
  const invalidateFooter = useInvalidateAdminFooter();
  const [items, setItems] = useState(sections);
  const [status, setStatus] = useState("");
  const [isPending, startTransition] = useTransition();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    setItems(sections);
  }, [sections]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((section) => section.id === active.id);
    const newIndex = items.findIndex((section) => section.id === over.id);
    const nextItems = arrayMove(items, oldIndex, newIndex).map((section, index) => ({
      ...section,
      order: index,
    }));

    setItems(nextItems);
    setStatus("");
    startTransition(async () => {
      const result = await updateFooterSectionsOrder(
        nextItems.map((section) => ({ id: section.id, order: section.order })),
      );

      setStatus(result.ok ? "Orden actualizado" : result.message ?? "Error al ordenar");
      if (!result.ok) {
        setItems(sections);
        return;
      }
      invalidateFooter();
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">Secciones base</h2>
            <p className="mt-1 text-sm text-slate-500">
              Arrastra para definir el orden; cada sección puede ocultarse sin eliminar sus enlaces.
            </p>
          </div>
          {isPending && (
            <div className="flex items-center gap-2 text-sm font-bold text-slate-400">
              <IoRefreshOutline className="animate-spin" />
              Guardando orden...
            </div>
          )}
        </div>
        {status && <p className="mt-3 text-sm font-bold text-slate-500">{status}</p>}
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map((section) => section.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {items.map((section) => (
              <SectionEditor key={section.id} section={section} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};

const SectionEditor = ({ section }: { section: FooterSection }) => {
  const invalidateFooter = useInvalidateAdminFooter();
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);
  const showNotification = useUIStore((state) => state.showNotification);
  const [title, setTitle] = useState(section.title);
  const [isActive, setIsActive] = useState(section.isActive);
  const [status, setStatus] = useState("");
  const [isPending, startTransition] = useTransition();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 40 : "auto",
    position: "relative" as const,
  };

  useEffect(() => {
    setTitle(section.title);
    setIsActive(section.isActive);
  }, [section.isActive, section.title]);

  const save = () => {
    setStatus("");
    startTransition(async () => {
      setAdminProcessing("loading");
      const result = await updateFooterSection({
        id: section.id,
        title,
        order: section.order,
        isActive,
      });
      setStatus(result.message ?? (result.ok ? "Guardado" : "Error"));
      setAdminProcessing(result.ok ? "success" : "error");
      showNotification(
        result.message ?? (result.ok ? "Sección actualizada" : "No se pudo actualizar"),
        result.ok ? "success" : "error",
      );
      if (result.ok) invalidateFooter();
    });
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={clsx(
        "rounded-md border bg-white p-5 shadow-sm transition-colors",
        isDragging ? "border-primary-200 bg-primary-50/50" : "border-slate-100",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={clsx(
                "inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-bold",
                isActive
                  ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-slate-100 text-slate-500",
              )}
            >
              {isActive ? "Visible" : "Oculta"}
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-slate-300">
              {section.key}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-bold text-slate-400">
              <IoMenuOutline size={14} />
              Arrastra
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-500">
            {section.links.length} enlaces configurados
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsActive((current) => !current)}
            className="circle-button"
            title={isActive ? "Ocultar sección" : "Mostrar sección"}
          >
            {isActive ? <IoEyeOutline /> : <IoEyeOffOutline />}
          </button>
          <button
            {...attributes}
            {...listeners}
            type="button"
            className="circle-button cursor-grab active:cursor-grabbing"
            title="Ordenar sección"
          >
            <IoMenuOutline />
          </button>
        </div>
      </div>

      <div className="mt-5">
        <Field label="Título visible">
          <input
            className="admin-input"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={isPending}
          className="btn-primary inline-flex items-center"
        >
          <IoSaveOutline className="mr-2 h-5 w-5" />
          {isPending ? "Guardando..." : "Guardar"}
        </button>
        {status && <p className="text-sm font-bold text-slate-500">{status}</p>}
      </div>
    </article>
  );
};

const LinksTab = ({
  sections,
  categories,
  brands,
  legalPages,
}: {
  sections: FooterSection[];
  categories: OptionItem[];
  brands: OptionItem[];
  legalPages: LegalItem[];
}) => {
  const invalidateFooter = useInvalidateAdminFooter();
  const [currentSections, setCurrentSections] = useState(sections);
  const firstSectionId = sections[0]?.id ?? "";
  const [selectedSectionId, setSelectedSectionId] = useState(firstSectionId);
  const selectedSection =
    currentSections.find((section) => section.id === selectedSectionId) ??
    currentSections[0];
  const [draft, setDraft] = useState<LinkDraft>(emptyLinkDraft(firstSectionId));
  const [deleteTarget, setDeleteTarget] = useState<FooterLink | null>(null);
  const [status, setStatus] = useState("");
  const [isPending, startTransition] = useTransition();
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);
  const showNotification = useUIStore((state) => state.showNotification);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    setCurrentSections(sections);
  }, [sections]);

  const linkOptions = useMemo(() => {
    if (draft.type === "CATEGORY") return categories.map((item) => ({ id: item.id, label: item.name }));
    if (draft.type === "BRAND") return brands.map((item) => ({ id: item.id, label: item.name }));
    if (draft.type === "LEGAL_PAGE") return legalPages.map((item) => ({ id: item.slug, label: item.title }));
    return [];
  }, [brands, categories, draft.type, legalPages]);

  const editLink = (link: FooterLink) => {
    setDraft({
      id: link.id,
      sectionId: link.sectionId,
      label: link.label,
      type: link.type,
      href: link.href,
      referenceId: link.referenceId ?? "",
      order: link.order,
      isActive: link.isActive,
      opensInNewTab: link.opensInNewTab,
    });
  };

  const save = () => {
    setStatus("");
    startTransition(async () => {
      setAdminProcessing("loading");
      const result = await createUpdateFooterLink({
        ...draft,
        order: draft.id ? draft.order : selectedSection.links.length,
      });
      setStatus(result.message ?? (result.ok ? "Guardado" : "Error"));
      setAdminProcessing(result.ok ? "success" : "error");
      showNotification(
        result.message ?? (result.ok ? "Enlace guardado" : "No se pudo guardar"),
        result.ok ? "success" : "error",
      );
      if (result.ok) {
        setDraft(emptyLinkDraft(draft.sectionId));
        invalidateFooter();
      }
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = selectedSection.links.findIndex((link) => link.id === active.id);
    const newIndex = selectedSection.links.findIndex((link) => link.id === over.id);
    const nextLinks = arrayMove(selectedSection.links, oldIndex, newIndex).map(
      (link, index) => ({ ...link, order: index }),
    );
    const previousSections = currentSections;

    setCurrentSections((items) =>
      items.map((section) =>
        section.id === selectedSection.id ? { ...section, links: nextLinks } : section,
      ),
    );
    setStatus("");

    startTransition(async () => {
      const result = await updateFooterLinksOrder(
        nextLinks.map((link) => ({ id: link.id, order: link.order })),
      );

      setStatus(result.ok ? "Orden actualizado" : result.message ?? "Error al ordenar");
      if (!result.ok) {
        setCurrentSections(previousSections);
        return;
      }
      invalidateFooter();
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      setAdminProcessing("loading");
      const result = await deleteFooterLink(deleteTarget.id);
      setStatus(result.message ?? (result.ok ? "Eliminado" : "Error"));
      setAdminProcessing(result.ok ? "success" : "error");
      showNotification(
        result.message ?? (result.ok ? "Enlace eliminado" : "No se pudo eliminar"),
        result.ok ? "success" : "error",
      );
      setDeleteTarget(null);
      if (result.ok) invalidateFooter();
    });
  };

  if (!selectedSection) return null;

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <div className="rounded-md border border-slate-100 bg-white p-5 shadow-premium space-y-4">
        <div>
          <h2 className="text-lg font-black text-slate-900">
            {draft.id ? "Editar enlace" : "Nuevo enlace"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Selecciona destino, texto y sección donde aparecerá.
          </p>
        </div>

        <Field label="Sección">
          <select
            className="admin-input"
            value={draft.sectionId}
            onChange={(event) => {
              const sectionId = event.target.value;
              setSelectedSectionId(sectionId);
              setDraft((current) => ({ ...current, sectionId }));
            }}
          >
            {sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.title}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Texto">
            <input
              className="admin-input"
              value={draft.label}
              onChange={(event) => setDraft((current) => ({ ...current, label: event.target.value }))}
            />
          </Field>
          <Field label="Tipo">
            <select
              className="admin-input"
              value={draft.type}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  type: event.target.value as LinkType,
                  href: event.target.value === "EXTERNAL" ? "https://" : "/",
                  referenceId: "",
                }))
              }
            >
              {Object.entries(FOOTER_LINK_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {linkOptions.length > 0 ? (
          <Field label="Destino">
            <select
              className="admin-input"
              value={draft.referenceId}
              onChange={(event) => setDraft((current) => ({ ...current, referenceId: event.target.value }))}
            >
              <option value="">Selecciona...</option>
              {linkOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <Field label={draft.type === "EXTERNAL" ? "URL externa" : "Ruta interna"}>
            <input
              className="admin-input"
              value={draft.href}
              onChange={(event) => setDraft((current) => ({ ...current, href: event.target.value }))}
              placeholder={draft.type === "EXTERNAL" ? "https://..." : "/products"}
            />
          </Field>
        )}

        <div className="flex flex-wrap gap-4 rounded-md border border-slate-100 bg-slate-50/70 p-3">
            <Toggle
              label="Visible"
              checked={draft.isActive}
              onChange={(checked) => setDraft((current) => ({ ...current, isActive: checked }))}
            />
            {(draft.type === "INTERNAL" || draft.type === "EXTERNAL") && (
              <Toggle
                label="Nueva pestaña"
                checked={draft.opensInNewTab}
                onChange={(checked) => setDraft((current) => ({ ...current, opensInNewTab: checked }))}
              />
            )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={save}
            disabled={isPending}
            className="btn-primary inline-flex items-center"
          >
            <IoSaveOutline className="mr-2 h-5 w-5" />
            {isPending ? "Guardando..." : "Guardar enlace"}
          </button>
          {draft.id && (
            <button
              type="button"
              onClick={() => setDraft(emptyLinkDraft(draft.sectionId))}
              className="btn-secondary"
            >
              Cancelar edición
            </button>
          )}
        </div>
        {status && <p className="text-sm font-bold text-slate-500">{status}</p>}
      </div>

      <div className="rounded-md border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">Enlaces por sección</h2>
            <p className="text-sm text-slate-500">{selectedSection.links.length} enlaces en {selectedSection.title}</p>
          </div>
          <select
            className="admin-input md:w-64"
            value={selectedSectionId}
            onChange={(event) => {
              setSelectedSectionId(event.target.value);
              setDraft(emptyLinkDraft(event.target.value));
            }}
          >
            {currentSections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.title}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          {selectedSection.links.length === 0 ? (
            <EmptyState label="Esta sección todavía no tiene enlaces." />
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={selectedSection.links.map((link) => link.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-3">
                  {selectedSection.links.map((link, index) => (
                    <SortableItemRow
                      key={link.id}
                      id={link.id}
                      title={link.label}
                      subtitle={`${FOOTER_LINK_TYPE_LABELS[link.type]} · ${link.href}`}
                      position={index + 1}
                      isActive={link.isActive}
                      onEdit={() => editLink(link)}
                      onDelete={() => setDeleteTarget(link)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>
      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Eliminar enlace"
        message={`Se eliminará definitivamente el enlace "${deleteTarget?.label ?? ""}". Esta acción no se puede deshacer.`}
        confirmText={isPending ? "Eliminando..." : "Sí, eliminar"}
        cancelText="Cancelar"
        variant="danger"
        icon={<IoTrashOutline size={46} />}
      />
    </div>
  );
};

const SocialTab = ({
  socialLinks,
  socialPlatformLabels,
}: {
  socialLinks: FooterSocialLink[];
  socialPlatformLabels: Record<SocialPlatform, string>;
}) => {
  const invalidateFooter = useInvalidateAdminFooter();
  const [items, setItems] = useState(socialLinks);
  const [draft, setDraft] = useState<SocialDraft>(emptySocialDraft);
  const [deleteTarget, setDeleteTarget] = useState<FooterSocialLink | null>(null);
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);
  const showNotification = useUIStore((state) => state.showNotification);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    setItems(socialLinks);
  }, [socialLinks]);

  const save = () => {
    setStatus("");
    startTransition(async () => {
      setAdminProcessing("loading");
      const formData = new FormData();
      const payload = {
        ...draft,
        order: draft.id ? draft.order : items.length,
      };
      Object.entries(payload).forEach(([key, value]) => {
        if (value !== undefined && value !== null) formData.append(key, String(value));
      });
      if (iconFile) formData.append("icon", iconFile);

      const result = await createUpdateFooterSocialLink(formData);
      setStatus(result.message ?? (result.ok ? "Guardado" : "Error"));
      setAdminProcessing(result.ok ? "success" : "error");
      showNotification(
        result.message ?? (result.ok ? "Red social guardada" : "No se pudo guardar"),
        result.ok ? "success" : "error",
      );
      if (result.ok) {
        setDraft(emptySocialDraft);
        setIconFile(null);
        setIconPreview(null);
        invalidateFooter();
      }
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      setAdminProcessing("loading");
      const result = await deleteFooterSocialLink(deleteTarget.id);
      setStatus(result.message ?? (result.ok ? "Eliminado" : "Error"));
      setAdminProcessing(result.ok ? "success" : "error");
      showNotification(
        result.message ?? (result.ok ? "Red social eliminada" : "No se pudo eliminar"),
        result.ok ? "success" : "error",
      );
      setDeleteTarget(null);
      if (result.ok) invalidateFooter();
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((link) => link.id === active.id);
    const newIndex = items.findIndex((link) => link.id === over.id);
    const nextItems = arrayMove(items, oldIndex, newIndex).map((link, index) => ({
      ...link,
      order: index,
    }));
    const previousItems = items;

    setItems(nextItems);
    setStatus("");

    startTransition(async () => {
      const result = await updateFooterSocialLinksOrder(
        nextItems.map((link) => ({ id: link.id, order: link.order })),
      );

      setStatus(result.ok ? "Orden actualizado" : result.message ?? "Error al ordenar");
      if (!result.ok) {
        setItems(previousItems);
        return;
      }
      invalidateFooter();
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <div className="rounded-md border border-slate-100 bg-white p-5 shadow-premium space-y-4">
        <div>
          <h2 className="text-lg font-black text-slate-900">
            {draft.id ? "Editar red social" : "Nueva red social"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Agrega canal, enlace e ícono custom opcional.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Plataforma">
            <select
              className="admin-input"
              value={draft.platform}
              onChange={(event) => {
                const platform = event.target.value as SocialPlatform;
                setDraft((current) => ({
                  ...current,
                  platform,
                  label: socialPlatformLabels[platform],
                }));
              }}
            >
              {Object.entries(socialPlatformLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Nombre">
            <input
              className="admin-input"
              value={draft.label}
              onChange={(event) => setDraft((current) => ({ ...current, label: event.target.value }))}
            />
          </Field>
        </div>

        <Field label="Enlace">
          <input
            className="admin-input"
            value={draft.href}
            onChange={(event) => setDraft((current) => ({ ...current, href: event.target.value }))}
            placeholder="https://instagram.com/tu-cuenta"
          />
        </Field>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Ícono personalizado
          </span>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full items-center gap-4 rounded-md border-2 border-dashed border-slate-200 bg-slate-50/70 p-4 text-left transition-colors hover:border-primary-200 hover:bg-primary-50/40"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500">
              {iconPreview || draft.iconUrl ? (
                <Image
                  src={iconPreview ?? draft.iconUrl ?? ""}
                  alt="Icono red social"
                  width={32}
                  height={32}
                  className="h-8 w-8 object-contain"
                  unoptimized={!!iconPreview}
                />
              ) : (
                <IoCloudUploadOutline size={22} />
              )}
            </span>
            <span>
              <span className="block text-sm font-bold text-slate-800">
                {iconFile ? iconFile.name : "Subir SVG, WEBP, PNG o JPG"}
              </span>
              <span className="mt-0.5 block text-xs font-medium text-slate-400">
                Si no cargas uno, se usará el ícono predeterminado.
              </span>
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".svg,image/svg+xml,image/webp,image/png,image/jpeg"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              setIconFile(file);
              setIconPreview(URL.createObjectURL(file));
              event.target.value = "";
            }}
          />
        </div>

        <div className="flex flex-wrap gap-4 rounded-md border border-slate-100 bg-slate-50/70 p-3">
            <Toggle
              label="Visible"
              checked={draft.isActive}
              onChange={(checked) => setDraft((current) => ({ ...current, isActive: checked }))}
            />
            <Toggle
              label="Nueva pestaña"
              checked={draft.opensInNewTab}
              onChange={(checked) => setDraft((current) => ({ ...current, opensInNewTab: checked }))}
            />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={save}
            disabled={isPending}
            className="btn-primary inline-flex items-center"
          >
            <IoAddOutline className="mr-2 h-5 w-5" />
            {isPending ? "Guardando..." : "Guardar red"}
          </button>
          {draft.id && (
            <button type="button" onClick={() => setDraft(emptySocialDraft)} className="btn-secondary">
              Cancelar edición
            </button>
          )}
        </div>
        {status && <p className="text-sm font-bold text-slate-500">{status}</p>}
      </div>

      <div className="rounded-md border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <div>
            <h2 className="text-lg font-black text-slate-900">Redes configuradas</h2>
            <p className="mt-1 text-sm text-slate-500">
              Arrastra para ordenar. El ícono custom es opcional.
            </p>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {items.length === 0 ? (
            <EmptyState label="Todavía no hay redes sociales." />
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={items.map((link) => link.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-3">
                  {items.map((link, index) => (
                    <SortableItemRow
                      key={link.id}
                      id={link.id}
                      title={link.label}
                      subtitle={`${FOOTER_SOCIAL_PLATFORM_LABELS[link.platform]} · ${link.href}`}
                      position={index + 1}
                      isActive={link.isActive}
                      onEdit={() => {
                        setDraft({
                          id: link.id,
                          platform: link.platform,
                          label: link.label,
                          href: link.href,
                          iconUrl: link.iconUrl,
                          order: link.order,
                          isActive: link.isActive,
                          opensInNewTab: link.opensInNewTab,
                        });
                        setIconFile(null);
                        setIconPreview(null);
                      }}
                      onDelete={() => setDeleteTarget(link)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>
      <ConfirmationModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Eliminar red social"
        message={`Se eliminará definitivamente la red "${deleteTarget?.label ?? ""}". Esta acción no se puede deshacer.`}
        confirmText={isPending ? "Eliminando..." : "Sí, eliminar"}
        cancelText="Cancelar"
        variant="danger"
        icon={<IoTrashOutline size={46} />}
      />
    </div>
  );
};

const PreviewTab = ({
  settings,
  sections,
  socialLinks,
}: {
  settings: FooterSettingsFormData;
  sections: FooterSection[];
  socialLinks: FooterSocialLink[];
}) => {
  const visibleSections = sections.filter((section) => section.isActive);

  return (
    <div className="rounded-md border border-slate-100 bg-slate-950 p-6 text-white shadow-premium">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_2fr]">
        <div>
          <h2 className="text-2xl font-black">{settings.brandName}</h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-slate-300">
            {settings.brandDescription}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {socialLinks.filter((link) => link.isActive).map((link) => (
              <span key={link.id} className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-white/10 text-white">
                {link.iconUrl ? (
                  <Image
                    src={link.iconUrl}
                    alt=""
                    width={22}
                    height={22}
                    className="h-5 w-5 object-contain"
                  />
                ) : (
                  <SocialIcon platform={link.platform} />
                )}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleSections.map((section) => (
            <div key={section.id}>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">
                {section.title}
              </h3>
              <div className="mt-3 space-y-2">
                {section.links.filter((link) => link.isActive).length === 0 ? (
                  <p className="text-sm text-slate-500">Sin enlaces visibles</p>
                ) : (
                  section.links
                    .filter((link) => link.isActive)
                    .map((link) => (
                      <p key={link.id} className="text-sm text-slate-200">
                        {link.label}
                      </p>
                    ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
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
    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
      {label}
    </span>
    {children}
    {error && <span className="block text-xs font-bold text-red-600">{error}</span>}
  </label>
);

const Toggle = ({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
    <input
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      className="h-4 w-4 accent-primary-600"
    />
    {label}
  </label>
);

const FormStatus = ({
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

const SortableItemRow = ({
  id,
  title,
  subtitle,
  position,
  isActive,
  onEdit,
  onDelete,
}: {
  id: string;
  title: string;
  subtitle: string;
  position: number;
  isActive: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 40 : "auto",
    position: "relative" as const,
  };

  return (
    <ItemRow
      refCallback={setNodeRef}
      style={style}
      title={title}
      subtitle={subtitle}
      position={position}
      isActive={isActive}
      isDragging={isDragging}
      dragAttributes={attributes}
      dragListeners={listeners}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
};

const ItemRow = ({
  refCallback,
  style,
  title,
  subtitle,
  position,
  isActive,
  isDragging,
  dragAttributes,
  dragListeners,
  onEdit,
  onDelete,
}: {
  refCallback: (node: HTMLElement | null) => void;
  style: React.CSSProperties;
  title: string;
  subtitle: string;
  position: number;
  isActive: boolean;
  isDragging: boolean;
  dragAttributes: DraggableAttributes;
  dragListeners: DraggableSyntheticListeners;
  onEdit: () => void;
  onDelete: () => void;
}) => (
  <article
    ref={refCallback}
    style={style}
    className={clsx(
      "flex flex-col gap-3 rounded-md border bg-slate-50/70 p-4 transition-colors md:flex-row md:items-center",
      isDragging ? "border-primary-200 bg-primary-50/70" : "border-slate-100",
    )}
  >
    <div className="flex min-w-0 flex-1 items-start gap-3">
      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white text-xs font-black text-slate-400 ring-1 ring-slate-200">
        {position}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-black text-slate-900">{title}</h3>
          <span
            className={clsx(
              "rounded-md px-2 py-0.5 text-xs font-bold",
              isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-200 text-slate-500",
            )}
          >
            {isActive ? "Visible" : "Oculto"}
          </span>
        </div>
        <p className="mt-1 break-all text-xs font-medium text-slate-500">{subtitle}</p>
      </div>
    </div>
    <div className="flex gap-2">
      <button
        {...dragAttributes}
        {...dragListeners}
        type="button"
        className="circle-button cursor-grab active:cursor-grabbing"
        title="Arrastrar para ordenar"
      >
        <IoMenuOutline />
      </button>
      <button type="button" onClick={onEdit} className="circle-button" title="Editar">
        <IoPencilOutline />
      </button>
      <button type="button" onClick={onDelete} className="circle-button hover:text-red-600" title="Eliminar">
        <IoTrashOutline />
      </button>
    </div>
  </article>
);

const EmptyState = ({ label }: { label: string }) => (
  <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center text-sm font-bold text-slate-400">
    {label}
  </div>
);

const SocialIcon = ({ platform }: { platform: SocialPlatform }) => {
  if (platform === "INSTAGRAM") return <IoLogoInstagram />;
  if (platform === "FACEBOOK") return <IoLogoFacebook />;
  if (platform === "TIKTOK") return <IoLogoTiktok />;
  if (platform === "WHATSAPP") return <IoLogoWhatsapp />;
  return <IoShareSocialOutline />;
};
