"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { register } from "@/features/auth/auth-service";

const roleOptions = [
  { label: "Admin", value: 1 },
  { label: "Responsable", value: 2 },
  { label: "Technicien", value: 3 },
] as const;

const allowedRoleValues = roleOptions.map((item) => item.value) as [1, 2, 3];

const schema = z
  .object({
    nom: z.string().min(2, "Nom: minimum 2 caracteres"),
    email: z.string().email("Email invalide"),
    password: z.string().min(8, "Mot de passe: minimum 8 caracteres"),
    confirmPassword: z.string().min(1, "Confirmation requise"),
    role: z.number().refine((value) => allowedRoleValues.includes(value as 1 | 2 | 3), {
      message: "Role invalide",
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "La confirmation doit etre identique au mot de passe",
  });

type FormData = z.infer<typeof schema>;

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    if (error.response?.status === 409) {
      return "Email deja utilise";
    }
    if (error.response?.status === 400 || error.response?.status === 422) {
      return "Validation invalide";
    }
  }
  return "Erreur lors de la creation du compte";
}

export default function RegisterPage() {
  const router = useRouter();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      nom: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: 2,
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const payload = {
        nom: values.nom,
        email: values.email,
        password: values.password,
        role: values.role,
      } as const;

      await register(payload);
      toast.success("Compte cree");
      router.push("/login");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md bg-white rounded-xl shadow p-6 space-y-4"
      >
        <h1 className="text-2xl font-semibold">Creer un compte</h1>

        <div className="space-y-1">
          <label className="text-sm">Nom</label>
          <input className="w-full border rounded px-3 py-2" {...form.register("nom")} />
          <p className="text-xs text-red-600">{form.formState.errors.nom?.message}</p>
        </div>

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

        <div className="space-y-1">
          <label className="text-sm">Confirmer mot de passe</label>
          <input
            type="password"
            className="w-full border rounded px-3 py-2"
            {...form.register("confirmPassword")}
          />
          <p className="text-xs text-red-600">
            {form.formState.errors.confirmPassword?.message}
          </p>
        </div>

        <div className="space-y-1">
          <label className="text-sm">Role</label>
          <select
            className="w-full border rounded px-3 py-2"
            {...form.register("role", { valueAsNumber: true })}
          >
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-red-600">{form.formState.errors.role?.message}</p>
        </div>

        <button
          disabled={form.formState.isSubmitting}
          className="w-full py-2 rounded bg-slate-900 text-white disabled:opacity-70"
        >
          {form.formState.isSubmitting ? "Creation..." : "Creer le compte"}
        </button>

        <p className="text-sm text-slate-600">
          Deja un compte ?{" "}
          <Link href="/login" className="text-slate-900 underline">
            Se connecter
          </Link>
        </p>
      </form>
    </div>
  );
}
