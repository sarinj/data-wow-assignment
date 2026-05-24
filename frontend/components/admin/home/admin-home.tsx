"use client"

import { useState } from "react"
import { toast } from "sonner"

import { getApiErrorMessage } from "@/api/client"
import type { Concert } from "@/api/concert/interface"
import { AdminConcertList } from "@/components/admin/home/components/admin-concert-list"
import { AdminStatsGrid } from "@/components/admin/home/components/admin-stats-grid"
import { CreateConcertForm } from "@/components/admin/home/components/create-concert-form"
import { DeleteConcertDialog } from "@/components/admin/home/components/delete-concert-dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAdminDashboardStatsQuery } from "@/hooks/use-admin-dashboard-api"
import {
  useConcertsQuery,
  useCreateConcertMutation,
  useDeleteConcertMutation,
} from "@/hooks/use-concerts-api"
import type { CreateConcertFormValues } from "@/lib/validations/concerts"

type AdminTab = "overview" | "create"

export function AdminHome() {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview")
  const [pendingDeleteConcert, setPendingDeleteConcert] =
    useState<Concert | null>(null)

  const concertsQuery = useConcertsQuery()
  const statsQuery = useAdminDashboardStatsQuery()

  const createMutation = useCreateConcertMutation(() => {
    toast.success("Create successfully")
    setActiveTab("overview")
  })

  const deleteMutation = useDeleteConcertMutation(() => {
    toast.success("Delete successfully")
    setPendingDeleteConcert(null)
  })

  const concerts = concertsQuery.data?.data ?? []
  const stats = statsQuery.data ?? {
    totalSeats: 0,
    reservedSeats: 0,
    cancelledCount: 0,
  }
  const deletingConcertId = deleteMutation.isPending
    ? deleteMutation.variables
    : undefined

  function handleCreate(values: CreateConcertFormValues) {
    createMutation.mutate(values, {
      onError: (error) => toast.error(getApiErrorMessage(error)),
    })
  }

  function handleDeleteRequest(concert: Concert) {
    setPendingDeleteConcert(concert)
  }

  function handleDeleteConfirm() {
    if (!pendingDeleteConcert) {
      return
    }

    deleteMutation.mutate(pendingDeleteConcert.id, {
      onError: (error) => toast.error(getApiErrorMessage(error)),
    })
  }

  return (
    <>
      <section className="w-full min-w-0 px-4 py-6 sm:px-6 sm:py-8 md:px-7.5 md:py-12">
        <div className="mx-auto flex w-full max-w-280 flex-col gap-6 md:gap-10">
          <AdminStatsGrid stats={stats} />

          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as AdminTab)}
            className="gap-6 md:gap-8"
          >
            <TabsList variant="line" className="h-8 max-w-full gap-5.5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="create">Create</TabsTrigger>
            </TabsList>

            <TabsContent
              value="overview"
              className="flex flex-col gap-5 md:gap-9"
            >
              <AdminConcertList
                concerts={concerts}
                deletingConcertId={deletingConcertId}
                isError={concertsQuery.isError}
                isLoading={concertsQuery.isLoading}
                onDelete={handleDeleteRequest}
              />
            </TabsContent>

            <TabsContent value="create">
              <CreateConcertForm
                isLoading={createMutation.isPending}
                onSubmit={handleCreate}
              />
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {pendingDeleteConcert && (
        <DeleteConcertDialog
          concert={pendingDeleteConcert}
          isDeleting={deletingConcertId === pendingDeleteConcert.id}
          onCancel={() => setPendingDeleteConcert(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </>
  )
}
