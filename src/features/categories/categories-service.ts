import { http } from "@/lib/api/http";
import { Category } from "@/types/api";

export async function getCategories() {
  const { data } = await http.get<Category[]>("/api/categories");
  return data;
}

export async function createCategory(payload: Omit<Category, "id">) {
  const { data } = await http.post<Category>("/api/categories", payload);
  return data;
}

export async function updateCategory(
  id: number | string,
  payload: Omit<Category, "id">,
) {
  const { data } = await http.put<Category>(`/api/categories/${id}`, payload);
  return data;
}

export async function deleteCategory(id: number | string) {
  await http.delete(`/api/categories/${id}`);
}
