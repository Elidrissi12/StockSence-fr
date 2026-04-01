"use client";

import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  getCategoryStockStats,
  getDashboardSummary,
  getStockTrend,
} from "@/features/reports/reports-service";

export default function DashboardPage() {
  const summary = useQuery({ queryKey: ["summary"], queryFn: () => getDashboardSummary(7) });
  const categoryStats = useQuery({
    queryKey: ["category-stats"],
    queryFn: getCategoryStockStats,
  });
  const trend = useQuery({ queryKey: ["trend"], queryFn: () => getStockTrend(30) });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Dashboard</h2>
      <div className="grid md:grid-cols-4 gap-4">
        <KpiCard label="Produits" value={summary.data?.totalProducts ?? 0} />
        <KpiCard label="Rupture faible" value={summary.data?.lowStockCount ?? 0} />
        <KpiCard label="Categories" value={summary.data?.totalCategories ?? 0} />
        <KpiCard label="Valeur stock" value={summary.data?.stockValue ?? 0} />
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-xl shadow">
          <h3 className="font-medium mb-4">Stock par categorie</h3>
          <BarChart width={500} height={280} data={categoryStats.data ?? []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="categoryName" />
            <YAxis />
            <Bar dataKey="totalQuantity" fill="#0f172a" />
          </BarChart>
        </div>
        <div className="bg-white p-4 rounded-xl shadow">
          <h3 className="font-medium mb-4">Tendance entree/sortie</h3>
          <LineChart width={500} height={280} data={trend.data ?? []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Line dataKey="totalIn" stroke="#16a34a" />
            <Line dataKey="totalOut" stroke="#dc2626" />
          </LineChart>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white rounded-xl p-4 shadow">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  );
}
