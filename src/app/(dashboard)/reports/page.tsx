"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import {
  exportExcel,
  exportPdf,
  getCategoryStockStats,
  getDashboardSummary,
  getRecentMovements,
  getStockTrend,
  sendReportEmail,
} from "@/features/reports/reports-service";
import { downloadFile } from "@/features/files/files-service";

type EmailForm = {
  to: string;
  subject: string;
  format: "pdf" | "excel";
  periodDays: number;
};

export default function ReportsPage() {
  const summary = useQuery({
    queryKey: ["summary-reports"],
    queryFn: () => getDashboardSummary(7),
  });
  const categoryStats = useQuery({
    queryKey: ["category-stock-stats"],
    queryFn: getCategoryStockStats,
  });
  const trend = useQuery({
    queryKey: ["stock-trend"],
    queryFn: () => getStockTrend(30),
  });
  const movements = useQuery({
    queryKey: ["recent-movements"],
    queryFn: () => getRecentMovements(20),
  });
  const form = useForm<EmailForm>({
    defaultValues: {
      format: "pdf",
      periodDays: 30,
    },
  });

  const downloadByFileId = async (fileId: string, fallbackName: string) => {
    if (!fileId) {
      toast.error("Export echoue: fileId manquant");
      return;
    }
    const blob = await downloadFile(fileId);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fallbackName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pdfMutation = useMutation({
    mutationFn: exportPdf,
    onSuccess: async (fileId) => {
      await downloadByFileId(fileId, "report.pdf");
      toast.success("PDF exporte");
    },
    onError: () => toast.error("Echec export PDF"),
  });

  const excelMutation = useMutation({
    mutationFn: exportExcel,
    onSuccess: async (fileId) => {
      await downloadByFileId(fileId, "report.xlsx");
      toast.success("Excel exporte");
    },
    onError: () => toast.error("Echec export Excel"),
  });

  const emailMutation = useMutation({
    mutationFn: sendReportEmail,
    onSuccess: () => {
      toast.success("Email envoye");
      form.reset();
    },
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Reports</h2>
      <div className="grid md:grid-cols-4 gap-4">
        <KpiCard label="Total produits" value={summary.data?.totalProducts ?? 0} />
        <KpiCard label="Produits critiques" value={summary.data?.lowStockCount ?? 0} />
        <KpiCard label="Stock total" value={summary.data?.totalStock ?? 0} />
        <KpiCard
          label="Mouvements recents"
          value={summary.data?.recentMovementsCount ?? (movements.data?.length ?? 0)}
        />
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-4 shadow min-h-[320px] min-w-0">
          <h3 className="font-medium mb-3">Quantite par categorie</h3>
          <ResponsiveContainer width="100%" height={260} minWidth={280} minHeight={220}>
            <BarChart data={categoryStats.data ?? []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="categoryName" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="totalQuantity" fill="#0f172a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-xl p-4 shadow min-h-[320px] min-w-0">
          <h3 className="font-medium mb-3">Tendance Entree/Sortie/Net</h3>
          <ResponsiveContainer width="100%" height={260} minWidth={280} minHeight={220}>
            <AreaChart data={trend.data ?? []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="totalIn" stroke="#16a34a" fill="#bbf7d0" />
              <Area type="monotone" dataKey="totalOut" stroke="#dc2626" fill="#fecaca" />
              <Area type="monotone" dataKey="net" stroke="#2563eb" fill="#bfdbfe" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="flex gap-3">
        <button
          onClick={() => pdfMutation.mutate()}
          className="px-4 py-2 rounded bg-slate-900 text-white"
        >
          Export PDF
        </button>
        <button
          onClick={() => excelMutation.mutate()}
          className="px-4 py-2 rounded bg-slate-700 text-white"
        >
          Export Excel
        </button>
      </div>
      <form
        onSubmit={form.handleSubmit((v) => emailMutation.mutate(v))}
        className="bg-white rounded-xl p-4 shadow grid md:grid-cols-5 gap-3"
      >
        <input className="border rounded px-3 py-2" placeholder="Destinataire" {...form.register("to")} />
        <input className="border rounded px-3 py-2" placeholder="Sujet" {...form.register("subject")} />
        <select className="border rounded px-3 py-2" {...form.register("format")}>
          <option value="pdf">PDF</option>
          <option value="excel">Excel</option>
        </select>
        <input
          type="number"
          className="border rounded px-3 py-2"
          placeholder="Periode (jours)"
          {...form.register("periodDays", { valueAsNumber: true })}
        />
        <button className="rounded bg-slate-900 text-white px-4">Envoyer</button>
      </form>
      <div className="bg-white rounded-xl p-4 shadow">
        <h3 className="font-medium mb-3">Mouvements recents</h3>
        <ul className="space-y-2 text-sm">
          {(movements.data ?? []).map((m, index) => (
            <li
              key={`${m.id}-${m.productId}-${m.createdAt ?? "no-date"}-${index}`}
              className="border rounded p-2 bg-slate-50"
            >
              {m.createdAt ? new Date(m.createdAt).toLocaleString() : "-"} | {m.productName} |{" "}
              {m.type} | {m.quantity}
            </li>
          ))}
        </ul>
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
