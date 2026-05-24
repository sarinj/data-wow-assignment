"use client"

import { useQuery } from "@tanstack/react-query"

import { getAdminDashboardStatsRequest } from "@/api/admin-dashboard/admin-dashboard.api"
import type { AdminDashboardStats } from "@/api/admin-dashboard/interface"

export const adminDashboardQueryKeys = {
  all: ["admin-dashboard"] as const,
  stats: () => [...adminDashboardQueryKeys.all, "stats"] as const,
}

export function useAdminDashboardStatsQuery() {
  return useQuery<AdminDashboardStats>({
    queryKey: adminDashboardQueryKeys.stats(),
    queryFn: getAdminDashboardStatsRequest,
  })
}
