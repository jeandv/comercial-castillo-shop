'use server';

import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-guards';

export type EarningsGranularity = 'day' | 'week' | 'month' | 'year';
export type PaymentFilter = 'all' | 'paid' | 'unpaid';

export interface GetEarningsAnalyticsParams {
  from?: string;
  to?: string;
  granularity?: EarningsGranularity;
  paymentStatus?: PaymentFilter;
  categoryId?: string;
  brandId?: string;
}

type EarningsSummary = {
  grossRevenue: number;
  netProfit: number;
  totalOrders: number;
  totalUnits: number;
  paidOrders: number;
  unpaidOrders: number;
  averageTicket: number;
  netMarginPercent: number;
};

type SeriesPoint = {
  label: string;
  grossRevenue: number;
  netProfit: number;
  orders: number;
};

type SegmentPoint = {
  id: string;
  name: string;
  grossRevenue: number;
  netProfit: number;
  unitsSold: number;
  orders: number;
};

type ProductPoint = {
  productId: string;
  productTitle: string;
  unitsSold: number;
  grossRevenue: number;
  netProfit: number;
};

type EarningsAnalyticsSuccess = {
  ok: true;
  filters: {
    from: string;
    to: string;
    granularity: EarningsGranularity;
    paymentStatus: PaymentFilter;
    categoryId: string;
    brandId: string;
  };
  summary: EarningsSummary;
  series: SeriesPoint[];
  byCategory: SegmentPoint[];
  byBrand: SegmentPoint[];
  topProducts: ProductPoint[];
};

type EarningsAnalyticsError = {
  ok: false;
  message: string;
};

type EarningsAnalyticsResult = EarningsAnalyticsSuccess | EarningsAnalyticsError;

export async function getEarningsAnalytics(
  params: GetEarningsAnalyticsParams = {},
): Promise<EarningsAnalyticsResult> {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false, message: guard.message };

  const {
    from,
    to,
    granularity = 'day',
    paymentStatus = 'all',
    categoryId,
    brandId,
  } = params;

  const now = new Date();
  const fromDate = from ? new Date(from) : new Date(now.getFullYear(), now.getMonth(), 1);
  const toDate = to ? new Date(to) : now;

  if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
    return { ok: false, message: 'Rango de fechas inválido' };
  }

  const orderWhere = {
    createdAt: {
      gte: fromDate,
      lte: toDate,
    },
    ...(paymentStatus === 'paid' && { isPaid: true }),
    ...(paymentStatus === 'unpaid' && { isPaid: false }),
  };

  const itemProductWhere = {
    ...(categoryId && { categoryId }),
    ...(brandId && { brandId }),
  };

  const orders = await prisma.order.findMany({
    where: orderWhere,
    select: {
      id: true,
      createdAt: true,
      isPaid: true,
      total: true,
      OrderItem: {
        where: {
          ...(Object.keys(itemProductWhere).length > 0 && { product: itemProductWhere }),
        },
        select: {
          quantity: true,
          price: true,
          costPriceSnapshot: true,
          product: {
            select: {
              id: true,
              title: true,
              costPrice: true,
              category: { select: { id: true, name: true } },
              brand: { select: { id: true, name: true } },
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: 'asc',
    },
  });

  const seriesMap = new Map<string, SeriesPoint>();
  const categoryMap = new Map<string, SegmentPoint>();
  const brandMap = new Map<string, SegmentPoint>();
  const productMap = new Map<string, ProductPoint>();

  let grossRevenue = 0;
  let netProfit = 0;
  let totalOrders = 0;
  let totalUnits = 0;
  let paidOrders = 0;
  let unpaidOrders = 0;

  for (const order of orders) {
    if (order.isPaid) paidOrders += 1;
    else unpaidOrders += 1;

    let orderGross = 0;
    let orderCost = 0;
    let orderUnits = 0;

    for (const item of order.OrderItem) {
      const itemGross = item.quantity * item.price;
      const itemCost = item.quantity * (item.costPriceSnapshot || item.product.costPrice || 0);
      const itemNet = itemGross - itemCost;
      const categoryKey = item.product.category?.id ?? 'uncategorized';
      const categoryName = item.product.category?.name ?? 'Sin categoría';
      const brandKey = item.product.brand?.id ?? 'unbranded';
      const brandName = item.product.brand?.name ?? 'Sin marca';

      orderGross += itemGross;
      orderCost += itemCost;
      orderUnits += item.quantity;

      upsertSegment(categoryMap, categoryKey, categoryName, itemGross, itemNet, item.quantity, 1);
      upsertSegment(brandMap, brandKey, brandName, itemGross, itemNet, item.quantity, 1);
      upsertProduct(productMap, item.product.id, item.product.title, item.quantity, itemGross, itemNet);
    }

    if (order.OrderItem.length === 0) continue;

    const orderNet = orderGross - orderCost;
    const bucket = getBucketLabel(order.createdAt, granularity);
    const seriesItem = seriesMap.get(bucket) ?? {
      label: bucket,
      grossRevenue: 0,
      netProfit: 0,
      orders: 0,
    };

    seriesItem.grossRevenue += orderGross;
    seriesItem.netProfit += orderNet;
    seriesItem.orders += 1;
    seriesMap.set(bucket, seriesItem);

    grossRevenue += orderGross;
    netProfit += orderNet;
    totalOrders += 1;
    totalUnits += orderUnits;
  }

  return {
    ok: true,
    filters: {
      from: fromDate.toISOString(),
      to: toDate.toISOString(),
      granularity,
      paymentStatus,
      categoryId: categoryId ?? '',
      brandId: brandId ?? '',
    },
    summary: {
      grossRevenue: round2(grossRevenue),
      netProfit: round2(netProfit),
      totalOrders,
      totalUnits,
      paidOrders,
      unpaidOrders,
      averageTicket: totalOrders > 0 ? round2(grossRevenue / totalOrders) : 0,
      netMarginPercent: grossRevenue > 0 ? round2((netProfit / grossRevenue) * 100) : 0,
    },
    series: Array.from(seriesMap.values()),
    byCategory: sortSegments(Array.from(categoryMap.values())),
    byBrand: sortSegments(Array.from(brandMap.values())),
    topProducts: Array.from(productMap.values())
      .sort((a, b) => b.grossRevenue - a.grossRevenue)
      .slice(0, 10),
  };
}

function upsertSegment(
  map: Map<string, SegmentPoint>,
  id: string,
  name: string,
  gross: number,
  net: number,
  units: number,
  orders: number,
) {
  const current = map.get(id) ?? {
    id,
    name,
    grossRevenue: 0,
    netProfit: 0,
    unitsSold: 0,
    orders: 0,
  };

  current.grossRevenue += gross;
  current.netProfit += net;
  current.unitsSold += units;
  current.orders += orders;
  map.set(id, current);
}

function upsertProduct(
  map: Map<string, ProductPoint>,
  id: string,
  title: string,
  units: number,
  gross: number,
  net: number,
) {
  const current = map.get(id) ?? {
    productId: id,
    productTitle: title,
    unitsSold: 0,
    grossRevenue: 0,
    netProfit: 0,
  };

  current.unitsSold += units;
  current.grossRevenue += gross;
  current.netProfit += net;
  map.set(id, current);
}

function sortSegments(data: SegmentPoint[]) {
  return data.sort((a, b) => b.grossRevenue - a.grossRevenue);
}

function getBucketLabel(date: Date, granularity: EarningsGranularity) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  if (granularity === 'day') return `${year}-${month}-${day}`;
  if (granularity === 'month') return `${year}-${month}`;
  if (granularity === 'year') return `${year}`;

  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((date.getTime() - firstDayOfYear.getTime()) / 86400000);
  const week = Math.ceil((dayOfYear + firstDayOfYear.getDay() + 1) / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

function round2(value: number) {
  return Number(value.toFixed(2));
}
