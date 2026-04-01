"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getLowStockAlerts,
  getLowStockProducts,
} from "@/features/alerts/alerts-service";

export default function AlertsPage() {
  const products = useQuery({
    queryKey: ["low-stock-products"],
    queryFn: getLowStockProducts,
    refetchInterval: 30_000,
  });
  const alerts = useQuery({
    queryKey: ["low-stock-alerts"],
    queryFn: () => getLowStockAlerts(20),
    refetchInterval: 30_000,
  });

  const isLoading = products.isLoading || alerts.isLoading;
  const hasError = products.isError || alerts.isError;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Alertes stock faible</h2>
        <button
          onClick={() => {
            products.refetch();
            alerts.refetch();
          }}
          className="px-3 py-2 rounded bg-slate-900 text-white text-sm"
        >
          Rafraichir
        </button>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-xl p-4 shadow text-sm text-slate-500">
          Chargement des alertes...
        </div>
      ) : null}

      {hasError ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          Erreur lors du chargement des alertes (401/403/500 possible).
        </div>
      ) : null}

      <div className="bg-white rounded-xl p-4 shadow">
        <h3 className="font-medium mb-2">Produits faibles</h3>
        {(products.data ?? []).length === 0 ? (
          <div className="text-sm text-slate-500">Aucune alerte pour le moment.</div>
        ) : (
          <ul className="space-y-2 text-sm">
            {(products.data ?? []).map((p, index) => (
              <li
                key={`${p.id}-${p.categoryId}-${p.name}-${index}`}
                className="border rounded p-2 bg-slate-50"
              >
                <div className="font-medium">{p.name}</div>
                <div className="text-slate-600">
                  Ref: {p.sku ?? "-"} | Qte: {p.quantity} | Seuil: {p.minimumQuantity} | Loc:{" "}
                  {p.localisation ?? "-"}
                </div>
                <span className="inline-block mt-1 px-2 py-0.5 rounded bg-red-100 text-red-700 text-xs">
                  Critique
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="bg-white rounded-xl p-4 shadow">
        <h3 className="font-medium mb-2">Dernieres alertes</h3>
        {(alerts.data ?? []).length === 0 ? (
          <div className="text-sm text-slate-500">Aucune alerte pour le moment.</div>
        ) : (
          <ul className="space-y-2 text-sm">
            {(alerts.data ?? []).map((a, index) => (
              <li
                key={`${a.id ?? a.productId}-${a.productName}-${a.dateUtc ?? "no-date"}-${index}`}
                className="border rounded p-2 bg-slate-50"
              >
                <div className="font-medium">{a.message}</div>
                <div className="text-slate-600">
                  Produit: {a.productName} | Type: {a.type} |{" "}
                  {a.dateUtc ? new Date(a.dateUtc).toLocaleString() : "-"}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
