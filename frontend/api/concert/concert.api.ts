import { apiClient, unwrapApiData } from "@/api/client"
import type { ApiResponse, PaginationParams } from "@/api/types"
import type { Concert, CreateConcertPayload } from "@/api/concert/interface"

export async function listConcertsRequest(
  params: PaginationParams = {},
): Promise<ApiResponse<Concert[]>> {
  const response = await apiClient.get<ApiResponse<Concert[]>>("/concerts", {
    params,
  })

  return response.data
}

export async function getConcertRequest(id: string): Promise<Concert> {
  const response = await apiClient.get<ApiResponse<Concert>>(
    `/concerts/${id}`,
  )

  return unwrapApiData(response)
}

export async function createConcertRequest(
  values: CreateConcertPayload,
): Promise<Concert> {
  const response = await apiClient.post<ApiResponse<Concert>>(
    "/admin/concerts",
    values,
  )

  return unwrapApiData(response)
}

export async function deleteConcertRequest(id: string): Promise<void> {
  await apiClient.delete(`/admin/concerts/${id}`)
}
