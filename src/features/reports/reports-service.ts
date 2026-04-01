import { http } from "@/lib/api/http";
import {
  CategoryStockStat,
  DashboardSummary,
  StockMovement,
  TrendPoint,
} from "@/types/api";

export async function getDashboardSummary(recentDays = 7) {
  const { data } = await http.get<DashboardSummary>(
    `/api/reports/dashboard-summary?recentDays=${recentDays}`,
  );
  return {
    totalProducts: data.totalProducts ?? data.nombreProduits ?? 0,
    lowStockCount: data.lowStockCount ?? data.produitsEnRupture ?? 0,
    totalStock: data.totalStock ?? data.stockTotal ?? 0,
    totalCategories:
      data.totalCategories ?? data.totalCategory ?? data.nombreCategories ?? 0,
    stockValue: data.stockValue ?? data.valeurStock ?? 0,
    recentMovementsCount:
      data.recentMovementsCount ?? data.nombreMouvementsRecents ?? 0,
  };
}

export async function getCategoryStockStats() {
  const { data } = await http.get<CategoryStockStat[]>(
    "/api/reports/category-stock-stats",
  );
  return data.map((item) => ({
    categoryName: item.categoryName ?? item.categorieNom ?? "Sans categorie",
    totalQuantity: item.totalQuantity ?? item.quantiteTotale ?? 0,
  }));
}

export async function getStockTrend(days = 30) {
  const { data } = await http.get<TrendPoint[]>(
    `/api/reports/stock-trend?days=${days}`,
  );
  return data.map((item) => {
    const totalIn = item.totalIn ?? item.totalEntree ?? 0;
    const totalOut = item.totalOut ?? item.totalSortie ?? 0;
    return {
      date: item.date ?? item.jour ?? "-",
      totalIn,
      totalOut,
      net: item.net ?? totalIn - totalOut,
    };
  });
}

export async function getRecentMovements(limit = 20) {
  const { data } = await http.get<StockMovement[]>(
    `/api/reports/recent-movements?limit=${limit}`,
  );
  return data.map((item) => ({
    ...item,
    productName: item.productName ?? item.produitNom ?? "Produit inconnu",
    quantity: item.quantity ?? item.quantite ?? 0,
    type: item.type ?? item.typeMouvement ?? "-",
    createdAt: item.createdAt ?? item.dateMouvement ?? "",
  }));
}

export async function exportPdf() {
  const { data } = await http.post<{ fileId?: string; id?: string }>(
    "/api/reports/export/pdf",
    {},
  );
  return data.fileId ?? data.id ?? "";
}

export async function exportExcel() {
  const { data } = await http.post<{ fileId?: string; id?: string }>(
    "/api/reports/export/excel",
    {},
  );
  return data.fileId ?? data.id ?? "";
}

export async function sendReportEmail(payload: {
  to: string;
  subject: string;
  format: "pdf" | "excel";
  periodDays: number;
}) {
  const { data } = await http.post("/api/reports/email", payload);
  return data;
}
