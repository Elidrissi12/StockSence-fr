import { jwtDecode } from "jwt-decode";
import { AuthUser, UserRole } from "@/types/api";

type JwtPayload = {
  sub?: string;
  email?: string;
  unique_name?: string;
  role?: UserRole;
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"?: UserRole;
};

export function parseUserFromToken(token: string): AuthUser {
  const payload = jwtDecode<JwtPayload>(token);
  const role =
    payload.role ??
    payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ??
    "Technicien";

  return {
    id: payload.sub,
    email: payload.email,
    fullName: payload.unique_name,
    role,
  };
}
