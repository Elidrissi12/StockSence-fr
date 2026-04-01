"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { getProducts } from "@/features/products/products-service";
import { createMovement, getProductMovements } from "@/features/stock/stock-service";

const movementSchema = z.object({
  productId: z.string().min(1, "Produit requis"),
  quantite: z.number().int().positive("Quantite invalide"),
  type: z.union([z.literal(1), z.literal(2)]),
});

type MovementForm = z.infer<typeof movementSchema>;
type BackendValidationError = { message?: string; title?: string; errors?: Record<string, string[]> };

export default function StockPage() {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const products = useQuery({ queryKey: ["products"], queryFn: getProducts });
  const movements = useQuery({
    queryKey: ["movements", selectedProductId],
    queryFn: () => getProductMovements(selectedProductId as string),
    enabled: Boolean(selectedProductId),
  });
  const form = useForm<MovementForm>({
    resolver: zodResolver(movementSchema),
    defaultValues: { productId: "", quantite: 1, type: 1 },
  });

  const createMutation = useMutation({
    mutationFn: createMovement,
    onSuccess: () => {
      toast.success("Mouvement enregistre");
      form.reset({ productId: "", quantite: 1, type: 1 });
    },
    onError: (error) => {
      const axiosError = error as AxiosError<BackendValidationError>;
      const first = axiosError.response?.data?.errors
        ? Object.entries(axiosError.response.data.errors)[0]?.[1]?.[0]
        : undefined;
      toast.error(first ?? axiosError.response?.data?.message ?? "Echec enregistrement mouvement");
    },
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Mouvements de stock</h2>
      <form
        onSubmit={form.handleSubmit((v) => createMutation.mutate(v))}
        className="bg-white rounded-xl p-4 shadow grid md:grid-cols-4 gap-3"
      >
        <select
          className="border rounded px-3 py-2"
          {...form.register("productId")}
        >
          <option value="">Produit</option>
          {(products.data ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.nom ?? p.name ?? p.reference ?? `#${p.id}`}
            </option>
          ))}
        </select>
        <input type="number" className="border rounded px-3 py-2" placeholder="Quantite" {...form.register("quantite", { valueAsNumber: true })} />
        <select
          className="border rounded px-3 py-2"
          {...form.register("type", { setValueAs: (v) => Number(v) })}
        >
          <option value={1}>Entree</option>
          <option value={2}>Sortie</option>
        </select>
        <div className="border rounded px-3 py-2 bg-slate-50" />
        <button className="rounded bg-slate-900 text-white px-4 py-2 md:col-span-4">
          Enregistrer
        </button>
        <p className="text-xs text-red-600 md:col-span-4">
          {form.formState.errors.productId?.message ??
            form.formState.errors.quantite?.message}
        </p>
      </form>

      <div className="bg-white rounded-xl p-4 shadow space-y-3">
        <h3 className="font-medium">Historique par produit</h3>
        <select
          className="border rounded px-3 py-2"
          value={selectedProductId ?? ""}
          onChange={(e) => setSelectedProductId(e.target.value || null)}
        >
          <option value="">Selectionner un produit</option>
          {(products.data ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.nom ?? p.name ?? p.reference ?? `#${p.id}`}
            </option>
          ))}
        </select>
        <ul className="space-y-2 text-sm">
          {(movements.data ?? []).map((m, index) => (
            <li key={`${m.id}-${m.produitId ?? m.productId}-${index}`} className="border rounded p-2 bg-slate-50">
              {m.typeMouvement ?? m.type} | Qte: {m.quantite ?? m.quantity} | {m.dateMouvement ?? m.createdAt}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
