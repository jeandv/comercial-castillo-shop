import { getPaginatedOrders } from "@/actions";
import { Pagination, Title, BreadcrumbAdmin } from "@/components";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderStatus } from "@prisma/client";
import { OrderStatusBadge } from "@/components/orders/badges/OrderStatusBadge";
import { PaymentStatusBadge } from "@/components/orders/badges/PaymentStatusBadge";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/ui/skeletons/TableSkeleton";
import { bolivarFormat, currencyFormat } from "@/utils";

interface Props {
  searchParams: {
    page?: string;
    status?: OrderStatus | "";
  };
}

export default function OrdersPage({ searchParams }: Props) {
  const page = searchParams.page ? parseInt(searchParams.page) : 1;
  const statusFilter = searchParams.status || undefined;

  return (
    <div className="animate-fade-in pb-10">
      <BreadcrumbAdmin items={[{ label: "Gestión de pedidos" }]} />
      <Title
        title="Gestión de Ordenes"
        subtitle="Historial completo de transacciones"
      />

      {/* Filtros */}
      <div className="mb-6 flex justify-end">
        <form className="flex items-center space-x-2 bg-white px-4 py-2 rounded-md shadow-sm border border-slate-200">
          <label htmlFor="status" className="text-sm font-bold text-slate-600">
            Filtrar por envío:
          </label>
          <select
            name="status"
            id="status"
            defaultValue={statusFilter || ""}
            className="text-sm border-0 bg-transparent py-1 pl-2 pr-8 text-slate-800 focus:ring-0 font-medium cursor-pointer"
          >
            <option value="">Todos</option>
            <option value="RECEIVED">Preparar</option>
            <option value="ON_THE_WAY">En camino</option>
            <option value="DELIVERED">Entregado</option>
          </select>
          <button
            type="submit"
            className="bg-primary-600 hover:bg-primary-700 text-white px-3 py-1.5 rounded-md text-sm font-bold transition-colors"
          >
            Filtrar
          </button>
        </form>
      </div>

      <Suspense fallback={<TableSkeleton />}>
        <AdminOrdersTableContent
          page={page}
          statusFilter={statusFilter as OrderStatus}
        />
      </Suspense>
    </div>
  );
}

async function AdminOrdersTableContent({
  page,
  statusFilter,
}: {
  page: number;
  statusFilter: OrderStatus | undefined;
}) {
  const {
    ok,
    orders = [],
    totalPages = 1,
  } = await getPaginatedOrders({ page, status: statusFilter });

  if (!ok) {
    redirect("/auth/login");
  }

  return (
    <div className="bg-white rounded-md shadow-premium border border-slate-100 overflow-hidden mb-10">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/50">
            <tr>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                ID Orden
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Fecha
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Cliente
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Correo
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Estado del Pago
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Total
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Estado del Envío
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {orders.map((order) => (
              <tr
                key={order.id}
                className="group hover:bg-slate-50/50 transition-colors duration-200"
              >
                <td className="px-6 py-5 whitespace-nowrap text-sm font-bold text-slate-900">
                  #{order.id.split("-").at(-1)}
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-600">
                  {order.createdAt.toLocaleDateString("es-VE", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-600">
                  <div className="font-medium text-slate-900">
                    {order.OrderAddress?.firstName}{" "}
                    {order.OrderAddress?.lastName}
                  </div>
                  {order.OrderAddress?.cedula && (
                    <div className="text-[11px] text-slate-400">
                      V-{order.OrderAddress.cedula}
                    </div>
                  )}
                </td>

                <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-600">
                  {order.user.email}
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <PaymentStatusBadge
                    orderId={order.id}
                    isPaid={order.isPaid}
                    isEditable={true}
                  />
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-900">
                      {currencyFormat(order.total)}
                    </span>
                    {order.totalBs && (
                      <span className="text-xs font-bold text-emerald-700">
                        {bolivarFormat(order.totalBs)}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <OrderStatusBadge
                    orderId={order.id}
                    currentStatus={order.status}
                    isEditable={true}
                  />
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <Link
                    href={`/orders/${order.id}`}
                    className="text-sm font-bold text-primary-600 hover:text-primary-700 transition-colors"
                  >
                    Ver Detalle
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-6 border-t border-slate-100 bg-slate-50/30 flex justify-center">
        <Pagination totalPages={totalPages} />
      </div>
    </div>
  );
}
