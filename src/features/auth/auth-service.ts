import { http } from "@/lib/api/http";
import { AuthResponse } from "@/types/api";

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  nom: string;
  email: string;
  role: 1 | 2 | 3;
  password: string;
};

export async function login(payload: LoginPayload) {
  const { data } = await http.post<AuthResponse>("/api/auth/login", payload);
  return data;
}

export async function register(payload: RegisterPayload) {
  const { data } = await http.post("/api/auth/register", payload);
  return data;
}
