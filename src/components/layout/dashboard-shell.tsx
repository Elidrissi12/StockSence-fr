"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";
import { useAuth } from "@/features/auth/auth-provider";

const baseNavItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/categories", label: "Categories" },
  { href: "/products", label: "Produits" },
  { href: "/stock", label: "Stock" },
  { href: "/alerts", label: "Alertes" },
  { href: "/reports", label: "Reports" },
  { href: "/files", label: "Fichiers" },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuth();
  const navItems =
    user?.role === "Admin"
      ? [...baseNavItems, { href: "/register", label: "Creer un compte" }]
      : baseNavItems;

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 w-64 bg-slate-900 text-white p-4 space-y-2 overflow-y-auto">
        <h1 className="text-xl font-semibold mb-4">StockSense</h1>
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded px-3 py-2 text-sm ${
                isActive ? "bg-slate-700" : "hover:bg-slate-800"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </aside>
      <main className="min-h-screen ml-64">
        <header className="h-16 px-6 bg-white border-b flex items-center justify-between sticky top-0 z-10">
          <div className="text-sm text-slate-600">Role: {user?.role}</div>
          <button
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="px-3 py-2 rounded bg-slate-900 text-white text-sm"
          >
            Deconnexion
          </button>
        </header>
        <section className="p-6">{children}</section>
      </main>
    </div>
  );
}
