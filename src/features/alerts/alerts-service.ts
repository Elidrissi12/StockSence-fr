import { http } from "@/lib/api/http";
import { LowStockAlert, Product } from "@/types/api";

export async function getLowStockProducts() {
  const { data } = await http.get<Product[]>("/api/alerts/low-stock-products");
  return data.map((item) => ({
    ...item,
    name: item.name ?? item.nom,
    sku: item.sku ?? item.reference,
    quantity: item.quantity ?? item.quantite ?? 0,
    minimumQuantity: item.minimumQuantity ?? item.seuilMin ?? 0,
    localisation: item.localisation ?? "-",
  }));
}

export async function getLowStockAlerts(limit = 20) {
  const { data } = await http.get<LowStockAlert[]>(
    `/api/alerts/low-stock-alerts?limit=${limit}`,
  );
  return data
    .map((item) => ({
      ...item,
      productName: item.productName ?? item.nom ?? "Produit inconnu",
      quantity: item.quantity ?? item.quantite ?? 0,
      minimumQuantity: item.minimumQuantity ?? item.seuilMin ?? 0,
      type: item.type ?? "StockFaible",
      message: item.message ?? "Stock sous le seuil minimum",
      dateUtc: item.dateUtc ?? "",
    }))
    .sort((a, b) => {
      const aTime = a.dateUtc ? new Date(a.dateUtc).getTime() : 0;
      const bTime = b.dateUtc ? new Date(b.dateUtc).getTime() : 0;
      return bTime - aTime;
    });
}
