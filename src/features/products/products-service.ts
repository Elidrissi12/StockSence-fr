import { http } from "@/lib/api/http";
import { Product } from "@/types/api";

export type CreateProductPayload = {
  nom: string;
  reference: string;
  categorieId: string;
  quantite: number;
  unite: string;
  localisation: string;
  seuilMin: number;
};

function toBackendProductPayload(payload: CreateProductPayload) {
  return {
    nom: payload.nom,
    reference: payload.reference,
    categorieId: payload.categorieId,
    quantite: payload.quantite,
    unite: payload.unite,
    localisation: payload.localisation,
    seuilMin: payload.seuilMin,
  };
}

export async function getProducts() {
  const { data } = await http.get<Product[]>("/api/products");
  return data;
}

export async function createProduct(payload: CreateProductPayload) {
  const { data } = await http.post<Product>(
    "/api/products",
    toBackendProductPayload(payload),
  );
  return data;
}

export async function updateProduct(
  id: number | string,
  payload: CreateProductPayload,
) {
  const { data } = await http.put<Product>(
    `/api/products/${id}`,
    toBackendProductPayload(payload),
  );
  return data;
}

export async function deleteProduct(id: number | string) {
  await http.delete(`/api/products/${id}`);
}
