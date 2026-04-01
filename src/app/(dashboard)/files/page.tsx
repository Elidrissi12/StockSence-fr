"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/auth-provider";
import {
  deleteFile,
  downloadFile,
  listFiles,
  uploadFile,
} from "@/features/files/files-service";
import type { StoredFileMetadata } from "@/types/api";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const TAG_OPTIONS = [
  { value: "", label: "Tous les tags" },
  { value: "general", label: "general" },
  { value: "report-pdf", label: "report-pdf" },
  { value: "report-excel", label: "report-excel" },
];

function formatBytes(n?: number) {
  if (n == null || Number.isNaN(n)) return "—";
  if (n < 1024) return `${n} o`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} Ko`;
  return `${(n / (1024 * 1024)).toFixed(1)} Mo`;
}

function formatDate(iso?: string) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("fr-FR");
  } catch {
    return iso;
  }
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function getApiErrorMessage(error: unknown, fallback: string) {
  if (error instanceof AxiosError) {
    const data = error.response?.data;
    if (typeof data === "string" && data.trim()) return data;
    if (data && typeof data === "object") {
      const msg = (data as { message?: string; title?: string }).message
        ?? (data as { title?: string }).title;
      if (typeof msg === "string" && msg.trim()) return msg;
    }
  }
  return fallback;
}

export default function FilesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const canDelete = user?.role === "Admin" || user?.role === "Responsable";

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchDraft, setSearchDraft] = useState("");
  const [tagDraft, setTagDraft] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedTag, setAppliedTag] = useState("");

  const [uploadTag, setUploadTag] = useState("");

  const listQuery = useQuery({
    queryKey: ["files", page, pageSize, appliedSearch, appliedTag],
    queryFn: () =>
      listFiles({
        page,
        pageSize,
        search: appliedSearch || undefined,
        tag: appliedTag || undefined,
      }),
  });

  useEffect(() => {
    const err = listQuery.error;
    if (err instanceof AxiosError && err.response?.status === 401) {
      toast.error("Session expiree");
      router.push("/login");
    }
  }, [listQuery.error, router]);

  const applyFilters = () => {
    setAppliedSearch(searchDraft.trim());
    setAppliedTag(tagDraft.trim());
    setPage(1);
  };

  const uploadMutation = useMutation({
    mutationFn: ({ file, tag }: { file: File; tag?: string }) =>
      uploadFile(file, tag),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["files"] });
      toast.success("Fichier envoye");
    },
    onError: (error: unknown) => {
      const status = error instanceof AxiosError ? error.response?.status : undefined;
      if (status === 401) {
        toast.error("Session expiree");
        router.push("/login");
        return;
      }
      if (status === 400) {
        toast.error(getApiErrorMessage(error, "Validation invalide"));
        return;
      }
      toast.error(getApiErrorMessage(error, "Echec de l'upload"));
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async (meta: StoredFileMetadata) => {
      const blob = await downloadFile(meta.id);
      return { blob, meta };
    },
    onSuccess: ({ blob, meta }) => {
      downloadBlob(blob, meta.fileName);
      toast.success("Telechargement lance");
    },
    onError: (error: unknown) => {
      const status = error instanceof AxiosError ? error.response?.status : undefined;
      if (status === 401) {
        toast.error("Session expiree");
        router.push("/login");
        return;
      }
      toast.error(getApiErrorMessage(error, "Echec du telechargement"));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteFile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["files"] });
      toast.success("Fichier supprime");
    },
    onError: (error: unknown) => {
      const status = error instanceof AxiosError ? error.response?.status : undefined;
      if (status === 401) {
        toast.error("Session expiree");
        router.push("/login");
        return;
      }
      if (status === 403) {
        toast.error("Suppression refusee pour ce role");
        return;
      }
      if (status === 404) {
        toast.error("Fichier introuvable");
        return;
      }
      toast.error(getApiErrorMessage(error, "Echec de la suppression"));
    },
  });

  const data = listQuery.data;
  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 0;
  const totalItems = data?.totalItems ?? 0;

  const paginationLabel = useMemo(() => {
    if (!data) return "";
    return `Page ${data.page} / ${Math.max(1, totalPages)} — ${totalItems} fichier(s)`;
  }, [data, totalPages, totalItems]);

  const onUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("Fichier trop volumineux (max 10 Mo)");
      return;
    }
    uploadMutation.mutate({ file, tag: uploadTag.trim() || undefined });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Fichiers</h2>

      <div className="bg-white rounded-xl p-4 shadow space-y-3">
        <h3 className="font-medium">Envoyer un fichier</h3>
        <p className="text-sm text-slate-600">Taille maximale : 10 Mo (multipart).</p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <label className="text-sm">Tag (optionnel)</label>
            <input
              className="border rounded px-3 py-2 text-sm min-w-[180px]"
              placeholder="general, report-pdf…"
              value={uploadTag}
              onChange={(e) => setUploadTag(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm">Fichier</label>
            <input
              type="file"
              disabled={uploadMutation.isPending}
              onChange={onUploadChange}
              className="text-sm"
            />
          </div>
          {uploadMutation.isPending ? (
            <span className="text-sm text-slate-500">Envoi en cours…</span>
          ) : null}
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow space-y-4">
        <h3 className="font-medium">Liste</h3>
        <div className="flex flex-wrap gap-3 items-end">
          <div className="space-y-1">
            <label className="text-sm">Recherche (nom)</label>
            <input
              className="border rounded px-3 py-2 text-sm w-56"
              placeholder="Recherche partielle"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm">Tag</label>
            <select
              className="border rounded px-3 py-2 text-sm min-w-[180px]"
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
            >
              {TAG_OPTIONS.map((o) => (
                <option key={o.value || "all"} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={applyFilters}
            className="px-4 py-2 rounded bg-slate-900 text-white text-sm"
          >
            Appliquer
          </button>
          <div className="space-y-1">
            <label className="text-sm">Par page</label>
            <select
              className="border rounded px-3 py-2 text-sm"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {listQuery.isError ? (
          <p className="text-sm text-red-600">
            {listQuery.error instanceof AxiosError && listQuery.error.response?.status === 401
              ? "Session expiree."
              : "Impossible de charger la liste."}
          </p>
        ) : null}

        <div className="overflow-x-auto border rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left">
              <tr>
                <th className="p-2 font-medium">Nom</th>
                <th className="p-2 font-medium">Type</th>
                <th className="p-2 font-medium">Taille</th>
                <th className="p-2 font-medium">Tag</th>
                <th className="p-2 font-medium">Date</th>
                <th className="p-2 font-medium">Créé par (id)</th>
                <th className="p-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listQuery.isLoading ? (
                <tr>
                  <td colSpan={7} className="p-4 text-slate-500">
                    Chargement…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4 text-slate-500">
                    Aucun fichier.
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr key={String(row.id)} className="border-t">
                    <td className="p-2 max-w-[220px] truncate" title={row.fileName}>
                      {row.fileName}
                    </td>
                    <td className="p-2 text-slate-600">{row.contentType ?? "—"}</td>
                    <td className="p-2">{formatBytes(row.sizeBytes)}</td>
                    <td className="p-2">{row.tag ?? "—"}</td>
                    <td className="p-2 whitespace-nowrap">{formatDate(row.createdAtUtc)}</td>
                    <td className="p-2">{row.createdByUserId ?? "—"}</td>
                    <td className="p-2 whitespace-nowrap">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="text-blue-600 hover:underline disabled:opacity-50"
                          disabled={downloadMutation.isPending}
                          onClick={() => downloadMutation.mutate(row)}
                        >
                          Télécharger
                        </button>
                        {canDelete ? (
                          <button
                            type="button"
                            className="text-red-600 hover:underline disabled:opacity-50"
                            disabled={deleteMutation.isPending}
                            onClick={() => {
                              if (
                                typeof window !== "undefined" &&
                                !window.confirm("Supprimer ce fichier ?")
                              ) {
                                return;
                              }
                              deleteMutation.mutate(row.id);
                            }}
                          >
                            Supprimer
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="text-slate-600">{paginationLabel}</span>
          <div className="flex gap-2">
            <button
              type="button"
              className="px-3 py-1 rounded border disabled:opacity-40"
              disabled={page <= 1 || listQuery.isLoading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Précédent
            </button>
            <button
              type="button"
              className="px-3 py-1 rounded border disabled:opacity-40"
              disabled={totalPages === 0 || page >= totalPages || listQuery.isLoading}
              onClick={() => setPage((p) => p + 1)}
            >
              Suivant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
