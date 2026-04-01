"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  createCategory,
  deleteCategory,
  getCategories,
} from "@/features/categories/categories-service";

type CategoryForm = {
  name: string;
  description?: string;
};

export default function CategoriesPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const form = useForm<CategoryForm>();

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      form.reset();
      toast.success("Categorie creee");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Categories</h2>
      <form
        onSubmit={form.handleSubmit((v) => createMutation.mutate(v))}
        className="bg-white rounded-xl p-4 shadow grid md:grid-cols-3 gap-3"
      >
        <input className="border rounded px-3 py-2" placeholder="Nom" {...form.register("name")} />
        <input
          className="border rounded px-3 py-2"
          placeholder="Description"
          {...form.register("description")}
        />
        <button className="rounded bg-slate-900 text-white px-4">Ajouter</button>
      </form>
      <div className="bg-white rounded-xl shadow overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="text-left p-3">Nom</th>
              <th className="text-left p-3">Description</th>
              <th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-3">{c.name}</td>
                <td className="p-3">{c.description}</td>
                <td className="p-3">
                  <button
                    onClick={() => deleteMutation.mutate(c.id)}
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
