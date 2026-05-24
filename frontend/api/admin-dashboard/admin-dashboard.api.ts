import { apiClient, unwrapApiData } from "@/api/client"
import type { AdminDashboardStats } from "@/api/admin-dashboard/interface"
import type { ApiResponse } from "@/api/types"

export async function getAdminDashboardStatsRequest(): Promise<AdminDashboardStats> {
  const response = await apiClient.get<ApiResponse<AdminDashboardStats>>(
    "/admin/dashboard/stats",
  )

  return unwrapApiData(response)
}
