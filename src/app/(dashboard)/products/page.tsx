"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { getCategories } from "@/features/categories/categories-service";
import {
  createProduct,
  deleteProduct,
  getProducts,
} from "@/features/products/products-service";

const productSchema = z.object({
  nom: z.string().min(2, "Nom requis"),
  reference: z.string().min(1, "Reference requise"),
  categorieId: z.string().min(1, "Categorie requise"),
  quantite: z.number().int().min(0, "Quantite invalide"),
  unite: z.string().min(1, "Unite requise"),
  localisation: z.string().min(1, "Localisation requise"),
  seuilMin: z.number().int().min(0, "Seuil min invalide"),
});

type ProductForm = z.infer<typeof productSchema>;

type BackendValidationError = {
  message?: string;
  title?: string;
  errors?: Record<string, string[]>;
};

function extractBackendError(error: unknown) {
  const axiosError = error as AxiosError<BackendValidationError>;
  const data = axiosError.response?.data;
  if (!data) return "Creation produit invalide.";

  if (data.errors && typeof data.errors === "object") {
    const first = Object.entries(data.errors)[0];
    if (first) {
      const [field, messages] = first;
      return `${field}: ${messages[0]}`;
    }
  }

  return data.message ?? data.title ?? "Creation produit invalide.";
}

export default function ProductsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");

  const productsQuery = useQuery({ queryKey: ["products"], queryFn: getProducts });
  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const form = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      nom: "",
      reference: "",
      categorieId: "",
      quantite: 0,
      unite: "",
      localisation: "",
      seuilMin: 1,
    },
  });

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      form.reset();
      toast.success("Produit cree");
    },
    onError: (error) => {
      toast.error(extractBackendError(error));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });

  const filtered = useMemo(
    () =>
      (productsQuery.data ?? []).filter((p) =>
        `${p.nom ?? p.name ?? ""} ${p.reference ?? p.sku ?? ""}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [productsQuery.data, search],
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Produits</h2>
      <form
        onSubmit={form.handleSubmit((v) =>
          createMutation.mutate({
            nom: v.nom.trim(),
            reference: v.reference.trim(),
            categorieId: v.categorieId.trim(),
            quantite: v.quantite,
            unite: v.unite.trim(),
            localisation: v.localisation.trim(),
            seuilMin: v.seuilMin,
          }),
        )}
        className="bg-white rounded-xl p-4 shadow grid md:grid-cols-4 gap-3"
      >
        <input className="border rounded px-3 py-2" placeholder="Nom" {...form.register("nom")} />
        <input className="border rounded px-3 py-2" placeholder="Reference" {...form.register("reference")} />
        <input type="number" className="border rounded px-3 py-2" placeholder="Quantite" {...form.register("quantite", { valueAsNumber: true })} />
        <input
          type="number"
          className="border rounded px-3 py-2"
          placeholder="Seuil min"
          {...form.register("seuilMin", { valueAsNumber: true })}
        />
        <input className="border rounded px-3 py-2" placeholder="Unite (kg, pcs...)" {...form.register("unite")} />
        <input className="border rounded px-3 py-2" placeholder="Localisation" {...form.register("localisation")} />
        <select
          className="border rounded px-3 py-2"
          {...form.register("categorieId")}
        >
          <option value="">Categorie</option>
          {(categoriesQuery.data ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button className="rounded bg-slate-900 text-white px-4 py-2 md:col-span-4">
          Ajouter
        </button>
        <p className="text-xs text-red-600 md:col-span-4">
          {form.formState.errors.nom?.message ??
            form.formState.errors.reference?.message ??
            form.formState.errors.quantite?.message ??
            form.formState.errors.seuilMin?.message ??
            form.formState.errors.unite?.message ??
            form.formState.errors.localisation?.message ??
            form.formState.errors.categorieId?.message}
        </p>
      </form>
      <input
        className="border rounded px-3 py-2 bg-white"
        placeholder="Recherche produit/SKU"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="bg-white rounded-xl shadow overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="text-left p-3">Nom</th>
              <th className="text-left p-3">Reference</th>
              <th className="text-left p-3">Qte</th>
              <th className="text-left p-3">Unite</th>
              <th className="text-left p-3">Localisation</th>
              <th className="text-left p-3">Seuil</th>
              <th className="text-left p-3">Categorie</th>
              <th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3">{p.nom ?? p.name}</td>
                <td className="p-3">{p.reference ?? p.sku}</td>
                <td className="p-3">{p.quantite ?? p.quantity}</td>
                <td className="p-3">{p.unite}</td>
                <td className="p-3">{p.localisation}</td>
                <td className="p-3">{p.seuilMin ?? p.minimumQuantity}</td>
                <td className="p-3">{p.categoryName ?? p.categoryId}</td>
                <td className="p-3">
                  <button
                    onClick={() => deleteMutation.mutate(p.id)}
                    className="text-red-600"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
