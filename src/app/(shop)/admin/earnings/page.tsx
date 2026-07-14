import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getBrands, getCategories, getEarningsAnalytics } from "@/actions";
import { BreadcrumbAdmin, Title } from "@/components";
import { EarningsCharts } from "./ui/EarningsCharts";
import { ReactNode } from "react";

type Granularity = "day" | "week" | "month" | "year";
type PaymentStatus = "all" | "paid" | "unpaid";

interface Props {
  searchParams: {
    from?: string;
    to?: string;
    paymentStatus?: PaymentStatus;
    categoryId?: string;
    brandId?: string;
    granularity?: Granularity;
  };
}

export default async function EarningsPage({ searchParams }: Props) {
  const session = await auth();
  if (session?.user.role !== "admin") redirect("/admin/unauthorized");

  const granularity = normalizeGranularity(searchParams.granularity);
  const paymentStatus = normalizePaymentStatus(searchParams.paymentStatus);
  const from = searchParams.from;
  const to = searchParams.to;
  const categoryId = searchParams.categoryId ?? "";
  const brandId = searchParams.brandId ?? "";

  const [analyticsResult, categories, brands] = await Promise.all([
    getEarningsAnalytics({ from, to, granularity, paymentStatus, categoryId, brandId }),
    getCategories(),
    getBrands(),
  ]);

  if (!analyticsResult.ok) {
    return (
      <div className="animate-fade-in pb-10">
        <BreadcrumbAdmin items={[{ label: "Earnings" }]} />
        <Title title="Earnings" subtitle="Panel de ventas y ganancia neta" />
        <div className="bg-white border border-red-100 text-red-600 rounded-md p-4">
          {analyticsResult.message}
        </div>
      </div>
    );
  }

  const { summary, series, byCategory, byBrand, topProducts } = analyticsResult;

  return (
    <div className="animate-fade-in pb-10 space-y-6">
      <BreadcrumbAdmin items={[{ label: "Earnings" }]} />
      <Title title="Earnings" subtitle="Ventas brutas y ganancia neta v1 (sin envío/comisiones)" />

      <form className="bg-white rounded-md border border-slate-100 shadow-premium p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3 items-end">
        <FilterField label="Desde">
          <input
            type="date"
            name="from"
            defaultValue={from}
            className="w-full p-2.5 rounded-md border border-slate-200 text-sm"
          />
        </FilterField>
        <FilterField label="Hasta">
          <input
            type="date"
            name="to"
            defaultValue={to}
            className="w-full p-2.5 rounded-md border border-slate-200 text-sm"
          />
        </FilterField>
        <FilterField label="Pago">
          <select name="paymentStatus" defaultValue={paymentStatus} className="w-full p-2.5 rounded-md border border-slate-200 text-sm">
            <option value="all">Todas</option>
            <option value="paid">Pagadas</option>
            <option value="unpaid">No pagadas</option>
          </select>
        </FilterField>
        <FilterField label="Granularidad">
          <select name="granularity" defaultValue={granularity} className="w-full p-2.5 rounded-md border border-slate-200 text-sm">
            <option value="day">Dia</option>
            <option value="week">Semana</option>
            <option value="month">Mes</option>
            <option value="year">Ano</option>
          </select>
        </FilterField>
        <FilterField label="Categoría">
          <select name="categoryId" defaultValue={categoryId} className="w-full p-2.5 rounded-md border border-slate-200 text-sm">
            <option value="">Todas</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Marca">
          <select name="brandId" defaultValue={brandId} className="w-full p-2.5 rounded-md border border-slate-200 text-sm">
            <option value="">Todas</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </FilterField>
        <button
          type="submit"
          className="xl:col-span-6 md:w-fit px-4 py-2.5 rounded-md bg-primary-600 text-white text-sm font-bold hover:bg-primary-700 transition-colors"
        >
          Aplicar filtros
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
        <KpiCard label="Gross Revenue" value={formatCurrency(summary.grossRevenue)} />
        <KpiCard label="Net Profit v1" value={formatCurrency(summary.netProfit)} />
        <KpiCard label="Ordenes" value={summary.totalOrders.toLocaleString("es-VE")} />
        <KpiCard label="Unidades vendidas" value={summary.totalUnits.toLocaleString("es-VE")} />
        <KpiCard label="Ticket promedio" value={formatCurrency(summary.averageTicket)} />
        <KpiCard label="Margen neto" value={`${summary.netMarginPercent.toFixed(2)}%`} />
      </div>

      <EarningsCharts series={series} byCategory={byCategory} byBrand={byBrand} />

      <div className="bg-white rounded-md border border-slate-100 shadow-premium overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800">Top productos vendidos</h3>
          <p className="text-xs text-slate-500">
            Ordenes pagadas: {summary.paidOrders} | No pagadas: {summary.unpaidOrders}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/60">
              <tr>
                <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">Producto</th>
                <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">Unidades</th>
                <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">Gross</th>
                <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">Net v1</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topProducts.map((product) => (
                <tr key={product.productId} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 text-sm text-slate-700">{product.productTitle}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">{product.unitsSold.toLocaleString("es-VE")}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-slate-800">{formatCurrency(product.grossRevenue)}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-emerald-700">{formatCurrency(product.netProfit)}</td>
                </tr>
              ))}
              {topProducts.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">
                    No hay ventas para los filtros seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-md border border-slate-100 shadow-premium p-4">
      <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">{label}</p>
      <p className="text-xl font-black text-slate-800 mt-2">{value}</p>
    </div>
  );
}

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</label>
      {children}
    </div>
  );
}

function normalizeGranularity(value?: string): Granularity {
  if (value === "week" || value === "month" || value === "year") return value;
  return "day";
}

function normalizePaymentStatus(value?: string): PaymentStatus {
  if (value === "paid" || value === "unpaid") return value;
  return "all";
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}
