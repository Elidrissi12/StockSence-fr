import { http } from "@/lib/api/http";
import type { PagedFilesResponse, StoredFileMetadata } from "@/types/api";

export type ListFilesParams = {
  search?: string;
  tag?: string;
  page?: number;
  pageSize?: number;
};

export async function listFiles(params: ListFilesParams = {}) {
  const { data } = await http.get<PagedFilesResponse>("/api/files", {
    params: {
      search: params.search || undefined,
      tag: params.tag || undefined,
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 20,
    },
  });
  return data;
}

export async function uploadFile(file: File, tag?: string) {
  const formData = new FormData();
  formData.append("file", file);
  if (tag?.trim()) {
    formData.append("tag", tag.trim());
  }
  const { data } = await http.post<StoredFileMetadata>("/api/files/upload", formData);
  return data;
}

export async function getFile(id: number | string) {
  const { data } = await http.get<StoredFileMetadata>(`/api/files/${id}`);
  return data;
}

export async function downloadFile(id: number | string) {
  const { data } = await http.get(`/api/files/${id}/download`, {
    responseType: "blob",
  });
  return data as Blob;
}

export async function deleteFile(id: number | string) {
  await http.delete(`/api/files/${id}`);
}
