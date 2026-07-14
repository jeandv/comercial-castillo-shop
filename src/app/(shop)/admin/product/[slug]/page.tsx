import { getCategories, getProductBySlug, getBrands } from '@/actions';
import { Title, BreadcrumbAdmin } from '@/components';
import { redirect } from 'next/navigation';
import { ProductForm } from './ui/ProductForm';
import prisma from '@/lib/prisma';
import { mapAdminCoupon } from '@/lib/coupons/map-admin-coupon';
import { ProductCouponsPanel } from './ui/ProductCouponsPanel';
import { getExchangeRateDisplayState } from '@/lib/exchange/rates';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;

  const [product, categories, brands, exchangeState] = await Promise.all([
    getProductBySlug(slug),
    getCategories(),
    getBrands(),
    getExchangeRateDisplayState(),
  ]);

  if (!product && slug !== 'new') {
    redirect('/admin/products');
  }

  const isNew = slug === 'new';
  const title = isNew ? 'Nuevo producto' : 'Editar producto';

  return (
    <>
      <BreadcrumbAdmin
        hideAdmin={true}
        items={[
          { label: "Volver a gestión de productos", href: "/admin/products" },
          { label: title },
        ]}
      />
      <Title title={title} />
      <ProductForm
        product={product ?? {}}
        categories={categories}
        brands={brands}
        exchangeQuote={exchangeState.quote}
      />
      {!isNew && product?.id && (
        <ProductCouponsSection productId={product.id} productTitle={product.title} />
      )}
    </>
  );
}

async function ProductCouponsSection({
  productId,
  productTitle,
}: {
  productId: string;
  productTitle: string;
}) {
  const coupons = await prisma.coupon.findMany({
    where: {
      productId,
    },
    orderBy: [
      { isActive: "desc" },
      { expiresAt: "asc" },
      { createdAt: "desc" },
    ],
    include: {
      category: {
        select: {
          id: true,
          name: true,
        },
      },
      brand: {
        select: {
          id: true,
          name: true,
        },
      },
      product: {
        select: {
          id: true,
          title: true,
        },
      },
      _count: {
        select: {
          usages: true,
        },
      },
    },
  });

  return (
    <ProductCouponsPanel
      product={{ id: productId, title: productTitle }}
      coupons={coupons.map(mapAdminCoupon)}
    />
  );
}
