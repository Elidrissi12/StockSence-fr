"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/auth-provider";

const schema = z.object({
  email: z.email("Email invalide"),
  password: z.string().min(6, "Mot de passe requis"),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const form = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await auth.login(values.email, values.password);
      toast.success("Connexion reussie");
      router.push("/dashboard");
    } catch {
      toast.error("Echec de connexion");
    }
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md bg-white rounded-xl shadow p-6 space-y-4"
      >
        <h1 className="text-2xl font-semibold">Connexion StockSense</h1>
        <div className="space-y-1">
          <label className="text-sm">Email</label>
          <input className="w-full border rounded px-3 py-2" {...form.register("email")} />
          <p className="text-xs text-red-600">{form.formState.errors.email?.message}</p>
        </div>
        <div className="space-y-1">
          <label className="text-sm">Mot de passe</label>
          <input
            type="password"
            className="w-full border rounded px-3 py-2"
            {...form.register("password")}
          />
          <p className="text-xs text-red-600">{form.formState.errors.password?.message}</p>
        </div>
        <button
          disabled={form.formState.isSubmitting}
          className="w-full py-2 rounded bg-slate-900 text-white"
        >
          {form.formState.isSubmitting ? "Connexion..." : "Se connecter"}
        </button>
        <p className="text-sm text-slate-600">
          Pas encore de compte ?{" "}
          <Link href="/register" className="text-slate-900 underline">
            Creer un compte
          </Link>
        </p>
      </form>
    </div>
  );
}
