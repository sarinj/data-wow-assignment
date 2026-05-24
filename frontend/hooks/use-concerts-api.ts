"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  createConcertRequest,
  deleteConcertRequest,
  getConcertRequest,
  listConcertsRequest,
} from "@/api/concert/concert.api"
import type { Concert } from "@/api/concert/interface"
import type { ApiResponse, PaginationParams } from "@/api/types"
import { adminDashboardQueryKeys } from "@/hooks/use-admin-dashboard-api"
import type { CreateConcertFormValues } from "@/lib/validations/concerts"

export const concertQueryKeys = {
  all: ["concerts"] as const,
  list: (params: PaginationParams = {}) =>
    [...concertQueryKeys.all, "list", params] as const,
  detail: (id: string) => [...concertQueryKeys.all, "detail", id] as const,
}

export function useConcertsQuery(
  params: PaginationParams = { page: 1, limit: 100 },
) {
  return useQuery<ApiResponse<Concert[]>>({
    queryKey: concertQueryKeys.list(params),
    queryFn: () => listConcertsRequest(params),
  })
}

export function useConcertQuery(id: string) {
  return useQuery<Concert>({
    queryKey: concertQueryKeys.detail(id),
    queryFn: () => getConcertRequest(id),
    enabled: Boolean(id),
  })
}

export function useCreateConcertMutation(
  onSuccess?: (
    data: Concert,
    values: CreateConcertFormValues,
  ) => void | Promise<void>,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (values: CreateConcertFormValues) =>
      createConcertRequest(values),
    onSuccess: async (data, values) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: concertQueryKeys.all }),
        queryClient.invalidateQueries({
          queryKey: adminDashboardQueryKeys.all,
        }),
      ])
      await onSuccess?.(data, values)
    },
  })
}

export function useDeleteConcertMutation(
  onSuccess?: (id: string) => void | Promise<void>,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      await deleteConcertRequest(id)
      return id
    },
    onSuccess: async (id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: concertQueryKeys.all }),
        queryClient.invalidateQueries({
          queryKey: adminDashboardQueryKeys.all,
        }),
      ])
      await onSuccess?.(id)
    },
  })
}
