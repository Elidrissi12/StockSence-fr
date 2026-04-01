import { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return <AuthGuard allowedRoles={["Admin"]}>{children}</AuthGuard>;
}
