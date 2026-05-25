"use client"

import { toast } from "sonner"

import { ConcertCard } from "@/components/home/concert-card"
import { StateCard } from "@/components/home/state-card"
import { useConcertsQuery } from "@/hooks/use-concerts-api"
import {
  useActiveReservationConcertIdsQuery,
  useCancelReservationMutation,
  useReserveConcertMutation,
} from "@/hooks/use-reservations-api"
import { getApiErrorMessage } from "@/api/client"

const LIST_PARAMS = {
  page: 1,
  limit: 100,
}

export function UserHome() {
  const concertsQuery = useConcertsQuery(LIST_PARAMS)
  const activeConcertIdsQuery = useActiveReservationConcertIdsQuery()

  const reserveMutation = useReserveConcertMutation(() => {
    toast.success("Reservation created.")
  })

  const cancelMutation = useCancelReservationMutation(() => {
    toast.success("Reservation cancelled.")
  })

  const activeConcertIds = new Set(activeConcertIdsQuery.data ?? [])

  function handleReserve(concertId: string) {
    reserveMutation.mutate(concertId, {
      onError: (error) => toast.error(getApiErrorMessage(error)),
    })
  }

  function handleCancel(concertId: string) {
    cancelMutation.mutate(concertId, {
      onError: (error) => toast.error(getApiErrorMessage(error)),
    })
  }

  return (
    <section className="w-full min-w-0 px-4 py-6 sm:px-6 sm:py-8 md:px-7.5 md:py-12.5">
      <div className="mx-auto flex w-full max-w-280 flex-col gap-4 md:gap-4.5">
        {concertsQuery.isLoading || activeConcertIdsQuery.isLoading ? (
          <StateCard>Loading concerts...</StateCard>
        ) : concertsQuery.isError || activeConcertIdsQuery.isError ? (
          <StateCard>
            Could not load concerts. Please refresh and try again.
          </StateCard>
        ) : concertsQuery.data?.data.length ? (
          concertsQuery.data.data.map((concert) => (
            <ConcertCard
              key={concert.id}
              concert={concert}
              isReserved={activeConcertIds.has(concert.id)}
              isReservePending={
                reserveMutation.isPending &&
                reserveMutation.variables === concert.id
              }
              isCancelPending={
                cancelMutation.isPending &&
                cancelMutation.variables === concert.id
              }
              onReserve={() => handleReserve(concert.id)}
              onCancel={() => handleCancel(concert.id)}
            />
          ))
        ) : (
          <StateCard>No concerts are available yet.</StateCard>
        )}
      </div>
    </section>
  )
}
