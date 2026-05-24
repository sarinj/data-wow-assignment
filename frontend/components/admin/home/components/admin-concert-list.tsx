"use client"

import type { Concert } from "@/api/concert/interface"
import { AdminConcertCard } from "@/components/admin/home/components/admin-concert-card"
import { AdminStateCard } from "@/components/admin/home/components/admin-state-card"

interface AdminConcertListProps {
  concerts: Concert[]
  deletingConcertId?: string
  isError: boolean
  isLoading: boolean
  onDelete: (concert: Concert) => void
}

export function AdminConcertList({
  concerts,
  deletingConcertId,
  isError,
  isLoading,
  onDelete,
}: AdminConcertListProps) {
  if (isLoading) {
    return <AdminStateCard>Loading concerts...</AdminStateCard>
  }

  if (isError) {
    return (
      <AdminStateCard>
        Could not load admin dashboard. Please refresh and try again.
      </AdminStateCard>
    )
  }

  if (!concerts.length) {
    return <AdminStateCard>No concerts are available yet.</AdminStateCard>
  }

  return concerts.map((concert) => (
    <AdminConcertCard
      key={concert.id}
      concert={concert}
      isDeleting={deletingConcertId === concert.id}
      onDelete={() => onDelete(concert)}
    />
  ))
}
