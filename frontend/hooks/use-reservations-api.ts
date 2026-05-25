"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  cancelReservationRequest,
  listAdminReservationsRequest,
  listActiveReservationConcertIdsRequest,
  listMyReservationsRequest,
  reserveConcertRequest,
} from "@/api/reservation/reservation.api"
import type { Reservation, ReservationLog } from "@/api/reservation/interface"
import type { ApiResponse, PaginationParams } from "@/api/types"
import { adminDashboardQueryKeys } from "@/hooks/use-admin-dashboard-api"
import { concertQueryKeys } from "@/hooks/use-concerts-api"

export const reservationQueryKeys = {
  all: ["reservations"] as const,
  mine: (params: PaginationParams = {}) =>
    [...reservationQueryKeys.all, "mine", params] as const,
  activeConcertIds: () =>
    [...reservationQueryKeys.all, "active-concert-ids"] as const,
  admin: (params: PaginationParams = {}) =>
    [...reservationQueryKeys.all, "admin", params] as const,
}

export function useMyReservationsQuery(params: PaginationParams = {}) {
  return useQuery<ApiResponse<Reservation[]>>({
    queryKey: reservationQueryKeys.mine(params),
    queryFn: () => listMyReservationsRequest(params),
  })
}

export function useActiveReservationConcertIdsQuery() {
  return useQuery<string[]>({
    queryKey: reservationQueryKeys.activeConcertIds(),
    queryFn: () => listActiveReservationConcertIdsRequest(),
  })
}

export function useAdminReservationsQuery(
  params: PaginationParams = { page: 1, limit: 100 },
) {
  return useQuery<ApiResponse<ReservationLog[]>>({
    queryKey: reservationQueryKeys.admin(params),
    queryFn: () => listAdminReservationsRequest(params),
  })
}

export function useReserveConcertMutation(
  onSuccess?: (data: Reservation, concertId: string) => void | Promise<void>,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (concertId: string) => reserveConcertRequest(concertId),
    onSuccess: async (data, concertId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminDashboardQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: concertQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: reservationQueryKeys.all }),
      ])
      await onSuccess?.(data, concertId)
    },
  })
}

export function useCancelReservationMutation(
  onSuccess?: (data: Reservation, concertId: string) => void | Promise<void>,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (concertId: string) => cancelReservationRequest(concertId),
    onSuccess: async (data, concertId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminDashboardQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: concertQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: reservationQueryKeys.all }),
      ])
      await onSuccess?.(data, concertId)
    },
  })
}
