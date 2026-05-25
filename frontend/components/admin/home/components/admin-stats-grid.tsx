import { CircleXIcon, MedalIcon, UserRoundIcon } from "lucide-react"
import type { ReactNode } from "react"

import type { AdminDashboardStats } from "@/api/admin-dashboard/interface"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface AdminStatsGridProps {
  stats: AdminDashboardStats
}

export function AdminStatsGrid({ stats }: AdminStatsGridProps) {
  return (
    <div className="grid gap-8.75 sm:grid-cols-2 xl:grid-cols-3">
      <StatCard
        className="bg-brand"
        icon={<UserRoundIcon aria-hidden />}
        label="Total of seats"
        value={stats.totalSeats ?? 0}
      />
      <StatCard
        className="bg-reservation-success"
        icon={<MedalIcon aria-hidden />}
        label="Reserve"
        value={stats.reservedSeats ?? 0}
      />
      <StatCard
        className="bg-reservation-cancel"
        icon={<CircleXIcon aria-hidden />}
        label="Cancel"
        value={stats.cancelledCount ?? 0}
      />
    </div>
  )
}

interface StatCardProps {
  className?: string
  icon: ReactNode
  label: string
  value: number
}

function StatCard({ className, icon, label, value }: StatCardProps) {
  return (
    <Card
      className={cn(
        "min-h-32 rounded-[8px] py-0 text-white ring-0 sm:min-h-37 md:min-h-43",
        className,
      )}
    >
      <CardContent className="flex h-full flex-col items-center justify-center px-6 py-4">
        <div className="[&_svg]:size-8 [&_svg]:stroke-[1.8]">{icon}</div>
        <p className="mt-3 text-base leading-none sm:text-lg md:text-xl">
          {label}
        </p>
        <p className="mt-5 text-4xl font-light leading-none md:mt-6 md:text-[44px]">
          {value.toLocaleString()}
        </p>
      </CardContent>
    </Card>
  )
}
