export type UserRole = "Admin" | "Responsable" | "Technicien";

export type AuthUser = {
  id?: string;
  email?: string;
  fullName?: string;
  role: UserRole;
};

export type AuthResponse = {
  token: string;
};

/** Métadonnées fichier (API /api/files) */
export type StoredFileMetadata = {
  id: number | string;
  fileName: string;
  contentType?: string;
  sizeBytes?: number;
  tag?: string;
  createdAtUtc?: string;
  createdByUserId?: number | string;
};

export type PagedFilesResponse = {
  items: StoredFileMetadata[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type Category = {
  id: number | string;
  name: string;
  description?: string;
};

export type Product = {
  id: number | string;
  name?: string;
  nom?: string;
  sku?: string;
  reference?: string;
  quantity?: number;
  quantite?: number;
  minimumQuantity?: number;
  seuilMin?: number;
  unite?: string;
  localisation?: string;
  categoryId: number | string;
  categoryName?: string;
};

export type StockMovementType = "In" | "Out";

export type StockMovement = {
  id: number | string;
  productId?: number | string;
  produitId?: number | string;
  productName?: string;
  produitNom?: string;
  quantity?: number;
  quantite?: number;
  type?: StockMovementType | "Entree" | "Sortie";
  typeMouvement?: "Entree" | "Sortie";
  note?: string;
  commentaire?: string;
  createdAt?: string;
  dateMouvement?: string;
};

export type DashboardSummary = {
  totalProducts?: number;
  nombreProduits?: number;
  lowStockCount?: number;
  produitsEnRupture?: number;
  totalStock?: number;
  stockTotal?: number;
  totalCategories?: number;
  totalCategory?: number;
  nombreCategories?: number;
  stockValue?: number;
  valeurStock?: number;
  recentMovementsCount?: number;
  nombreMouvementsRecents?: number;
};

export type CategoryStockStat = {
  categoryName?: string;
  categorieNom?: string;
  totalQuantity?: number;
  quantiteTotale?: number;
};

export type TrendPoint = {
  date?: string;
  jour?: string;
  totalIn?: number;
  totalOut?: number;
  totalEntree?: number;
  totalSortie?: number;
  net?: number;
};

export type LowStockAlert = {
  id?: number | string;
  productId?: number | string;
  productName?: string;
  nom?: string;
  quantity?: number;
  quantite?: number;
  minimumQuantity?: number;
  seuilMin?: number;
  reference?: string;
  localisation?: string;
  type?: string;
  message?: string;
  dateUtc?: string;
};

