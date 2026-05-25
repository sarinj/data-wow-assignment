"use client"

import { AdminHistoryTable } from "@/components/admin/history/components/admin-history-table"
import { useAdminReservationsQuery } from "@/hooks/use-reservations-api"

export function AdminHistory() {
  const logsQuery = useAdminReservationsQuery()
  const logs = logsQuery.data?.data ?? []

  return (
    <section className="w-full min-w-0 px-4 py-6 sm:px-6 sm:py-8 md:px-7.5 md:py-13">
      <div className="mx-auto w-full max-w-225.5 overflow-x-auto rounded-[3px] border border-table-border bg-card">
        <AdminHistoryTable
          logs={logs}
          isError={logsQuery.isError}
          isLoading={logsQuery.isLoading}
        />
      </div>
    </section>
  )
}
