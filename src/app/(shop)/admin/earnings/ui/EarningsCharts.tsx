"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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

interface Props {
  series: SeriesPoint[];
  byCategory: SegmentPoint[];
  byBrand: SegmentPoint[];
}

const COLORS = ["#2563eb", "#14b8a6", "#f97316", "#0ea5e9", "#22c55e", "#f43f5e"];

export function EarningsCharts({ series, byCategory, byBrand }: Props) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div className="bg-white rounded-md border border-slate-100 shadow-premium p-5 h-[340px]">
        <p className="text-sm font-bold text-slate-800 mb-4">Gross vs Net</p>
        <ResponsiveContainer width="100%" height="90%">
          <LineChart data={series}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" stroke="#64748b" fontSize={12} />
            <YAxis stroke="#64748b" fontSize={12} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="grossRevenue" name="Gross Revenue" stroke="#2563eb" strokeWidth={2} />
            <Line type="monotone" dataKey="netProfit" name="Net Profit v1" stroke="#14b8a6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-md border border-slate-100 shadow-premium p-5 h-[340px]">
        <p className="text-sm font-bold text-slate-800 mb-4">Distribución por categoría</p>
        <ResponsiveContainer width="100%" height="90%">
          <PieChart>
            <Pie data={byCategory} dataKey="grossRevenue" nameKey="name" outerRadius={100}>
              {byCategory.map((entry, index) => (
                <Cell key={entry.id} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-md border border-slate-100 shadow-premium p-5 h-[360px]">
        <p className="text-sm font-bold text-slate-800 mb-4">Categorías con mayor venta</p>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={byCategory.slice(0, 8)}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={12} />
            <Tooltip />
            <Bar dataKey="grossRevenue" fill="#2563eb" name="Gross Revenue" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-md border border-slate-100 shadow-premium p-5 h-[360px]">
        <p className="text-sm font-bold text-slate-800 mb-4">Marcas con mayor venta</p>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={byBrand.slice(0, 8)}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={12} />
            <Tooltip />
            <Bar dataKey="grossRevenue" fill="#14b8a6" name="Gross Revenue" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
