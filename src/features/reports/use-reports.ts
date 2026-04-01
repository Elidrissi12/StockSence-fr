import { useQuery } from "@tanstack/react-query";
import { getCategoryStockStats, getDashboardSummary, getStockTrend } from "./reports-service";

export function useDashboardSummary() {
  return useQuery({ queryKey: ["summary"], queryFn: () => getDashboardSummary(7) });
}

export function useCategoryStockStats() {
  return useQuery({ queryKey: ["category-stats"], queryFn: getCategoryStockStats });
}

export function useStockTrend() {
  return useQuery({ queryKey: ["trend"], queryFn: () => getStockTrend(30) });
}
