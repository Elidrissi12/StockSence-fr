"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { UserRole } from "@/types/api";
import { useAuth } from "@/features/auth/auth-provider";

export function AuthGuard({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles?: UserRole[];
}) {
  const router = useRouter();
  const { user, isAuthenticated, isInitializing } = useAuth();
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!isInitializing && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isInitializing, router]);

  if (!isHydrated || isInitializing) {
    return <div className="p-6">Chargement...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <div className="p-6 rounded-lg bg-red-50 text-red-700 border border-red-200">
        Acces refuse pour ce role.
      </div>
    );
  }

  return <>{children}</>;
}
