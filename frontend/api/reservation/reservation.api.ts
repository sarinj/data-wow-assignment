import { apiClient, unwrapApiData } from "@/api/client"
import type { ApiResponse, PaginationParams } from "@/api/types"
import type { Reservation, ReservationLog } from "@/api/reservation/interface"

export async function reserveConcertRequest(
  concertId: string,
): Promise<Reservation> {
  const response = await apiClient.post<ApiResponse<Reservation>>(
    `/concerts/${concertId}/reservations`,
  )

  return unwrapApiData(response)
}

export async function cancelReservationRequest(
  concertId: string,
): Promise<Reservation> {
  const response = await apiClient.delete<ApiResponse<Reservation>>(
    `/concerts/${concertId}/reservations/me`,
  )

  return unwrapApiData(response)
}

export async function listMyReservationsRequest(
  params: PaginationParams = {},
): Promise<ApiResponse<Reservation[]>> {
  const response = await apiClient.get<ApiResponse<Reservation[]>>(
    "/me/reservations",
    {
      params,
    },
  )

  return response.data
}

export async function listActiveReservationConcertIdsRequest(): Promise<string[]> {
  const response = await apiClient.get<ApiResponse<string[]>>(
    "/me/reservations/active-concert-ids",
  )

  return unwrapApiData(response)
}

export async function listAdminReservationsRequest(
  params: PaginationParams = {},
): Promise<ApiResponse<ReservationLog[]>> {
  const response = await apiClient.get<ApiResponse<ReservationLog[]>>(
    "/admin/reservations",
    {
      params,
    },
  )

  return response.data
}
