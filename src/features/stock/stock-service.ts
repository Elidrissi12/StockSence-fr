import { http } from "@/lib/api/http";
import { StockMovement } from "@/types/api";

export type MovementPayload = {
  productId: string;
  quantite: number;
  type: 1 | 2;
};

export async function createMovement(payload: MovementPayload) {
  const exactBackendPayload = {
    productId: payload.productId,
    type: payload.type,
    quantite: payload.quantite,
  };
  const { data } = await http.post<StockMovement>(
    "/api/stock/movements",
    exactBackendPayload,
  );
  return data;
}

export async function getProductMovements(productId: string) {
  const { data } = await http.get<StockMovement[]>(
    `/api/stock/products/${productId}/movements`,
  );
  return data;
}
