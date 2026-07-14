export const revalidate = 604800; //7 días
import { Metadata, ResolvingMetadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { titleFont } from "@/config/fonts";
import { getProductBySlug, getContactSettings } from "@/actions";
import { isInWishlist } from "@/actions/wishlist/is-in-wishlist";
import { AddToCart } from "./ui/AddToCart";
import { ProductImageGallery } from "./ui/ProductImageGallery";
import { ProductDetailSkeleton } from "@/components/ui/skeletons/ProductDetailSkeleton";
import {
  BolivarReference,
  CartRecommendations,
  ProductTrustBadges,
  BreadcrumbProductPage,
  RecentlyViewedTracker,
} from "@/components";
import { getExchangeRateDisplayState } from "@/lib/exchange/rates";

interface Props {
  params: {
    slug: string;
  };
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const slug = params.slug;
  const [product, exchangeState] = await Promise.all([
    getProductBySlug(slug),
    getExchangeRateDisplayState(),
  ]);

  if (!product) return {};

  const activeImage = product.images[1] || product.images[0] || "no-image.jpg";
  const imageUrl = activeImage.startsWith("http")
    ? activeImage
    : `/products/${activeImage}`;

  return {
    title: product.title,
    description: product.description,
    openGraph: {
      title: product.title,
      description: product.description,
      images: [imageUrl],
    },
  };
}

export default function ProductBySlugPage({ params }: Props) {
  const { slug } = params;

  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductBySlugContent slug={slug} />
    </Suspense>
  );
}

async function ProductBySlugContent({ slug }: { slug: string }) {
  const [product, exchangeState] = await Promise.all([
    getProductBySlug(slug),
    getExchangeRateDisplayState(),
  ]);

  if (!product) {
    notFound();
  }

  const initialIsInWishlist = await isInWishlist(product.id);
  const settings = await getContactSettings();
  const whatsappPhone = settings.contactWhatsappPhone ?? "584122901679";
  const descriptionHtml = normalizeQuillHtml(product.description);
  const quote = exchangeState.quote;

  const isDiscountActive = !!(
    product.discount &&
    product.discount > 0 &&
    product.discountEndsAt &&
    new Date(product.discountEndsAt) > new Date()
  );
  const finalPrice =
    isDiscountActive && product.discount
      ? product.price - product.price * (product.discount / 100)
      : product.price;

  return (
    <div className="motion-reveal mb-20">
      <RecentlyViewedTracker slug={product.slug} />
      <BreadcrumbProductPage
        productTitle={product.title}
        brandId={product.brand?.id ?? null}
        brandName={product.brand?.name ?? null}
        categoryId={product.category?.id ?? null}
        categoryName={product.category?.name ?? null}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-8">
        <div className="md:hidden col-span-full">
          <h1
            className={`${titleFont.className} antialiased font-medium text-xl`}
          >
            {product.title}
          </h1>
          {product.brand && (
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 block">
              {product.brand.name}
            </span>
          )}
        </div>

        {/* Galería de imágenes */}
        <div className="col-span-1">
          <ProductImageGallery title={product.title} images={product.images} />
          <div className="hidden md:block">
            <ProductTrustBadges />
          </div>
        </div>

        {/* Detalles */}
        <div className="col-span-1 px-5">
          <h1
            className={`hidden md:block ${titleFont.className} antialiased font-medium text-4xl`}
          >
            {product.title}
          </h1>
          {product.brand && (
            <span className="hidden md:block text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">
              {product.brand.name}
            </span>
          )}

          {isDiscountActive ? (
            <div className="flex flex-col my-6">
              <div className="flex items-center gap-3">
                <span className="text-xl sm:text-2xl text-slate-400 line-through decoration-slate-300 font-medium">
                  $
                  {product.price.toLocaleString("es-ES", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span className="bg-red-50 border border-red-100 text-red-600 text-xs font-black px-2.5 py-1 rounded-md uppercase tracking-wider">
                  -{product.discount}% OFF
                </span>
              </div>
              <p className="text-[36px] sm:text-[44px] font-black text-red-600 leading-none mt-1.5 tracking-tight">
                $
                {finalPrice.toLocaleString("es-ES", {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 2,
                })}
              </p>
              <BolivarReference
                amountUsd={finalPrice}
                quote={quote}
                className="mt-2 text-sm"
                showRate
              />
              {product.discountEndsAt && (
                <span className="text-[10px] text-red-600 uppercase tracking-widest mt-2 font-bold block">
                  Válido hasta{" "}
                  {new Date(product.discountEndsAt).toLocaleDateString("es-ES")}{" "}
                  a las{" "}
                  {new Date(product.discountEndsAt).toLocaleTimeString(
                    "en-US",
                    { hour: "numeric", minute: "2-digit", hour12: true },
                  )}
                </span>
              )}
              <span className="text-xs font-medium uppercase tracking-widest text-slate-400 mt-3">
                Quedan: {product.inStock}
              </span>

              {/* Tiempo estimado de entrega */}
              <div className="flex items-center gap-2 mt-4 py-2 px-3 bg-emerald-50 border border-emerald-100 rounded-lg w-fit">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                  Entrega estimada: <span className="text-emerald-800 font-black">Máximo 24 horas</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="my-6">
              <p className="text-[32px] sm:text-[36px] font-black text-slate-900 tracking-tight">
                $
                {product.price.toLocaleString("es-ES", {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 2,
                })}
              </p>
              <BolivarReference
                amountUsd={product.price}
                quote={quote}
                className="mt-2 block text-sm"
                showRate
              />
              <span className="text-xs font-medium uppercase tracking-widest text-slate-400 mt-3">
                Quedan: {product.inStock}
              </span>

              {/* Tiempo estimado de entrega */}
              <div className="flex items-center gap-2 mt-4 py-2 px-3 bg-emerald-50 border border-emerald-100 rounded-lg w-fit">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                  Entrega estimada: <span className="text-emerald-800 font-black">Máximo 24 horas</span>
                </p>
              </div>
            </div>
          )}

          <AddToCart
            product={product}
            initialIsInWishlist={initialIsInWishlist}
            whatsappPhone={whatsappPhone}
          />

          <div className="-mx-5 md:mx-0">
            <CartRecommendations />
          </div>

          {/* Descripción */}
          <div className="mt-10">
            <h3 className="text-xs font-medium uppercase tracking-widest text-slate-400 block mb-4">
              Descripción
            </h3>
            <div
              className="font-light text-slate-700 description-content"
              dangerouslySetInnerHTML={{ __html: descriptionHtml }}
            />
          </div>

          <div className="md:hidden">
            <ProductTrustBadges />
          </div>
        </div>
      </div>
    </div>
  );
}

function normalizeQuillHtml(html: string) {
  // Quill usa <p><br></p> para párrafos vacíos (espaciado gigante). Lo eliminamos.
  return (
    html
      // <p><br></p> / <p><br/></p> / con espacios
      .replace(/<p>\s*<br\s*\/?>\s*<\/p>/gi, "")
      // párrafos con &nbsp; (común al pegar)
      .replace(/<p>\s*&nbsp;\s*<\/p>/gi, "")
  );
}
