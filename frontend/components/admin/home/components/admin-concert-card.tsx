import { Trash2Icon, UserRoundIcon } from "lucide-react"

import type { Concert } from "@/api/concert/interface"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"

interface AdminConcertCardProps {
  concert: Concert
  isDeleting: boolean
  onDelete: () => void
}

export function AdminConcertCard({
  concert,
  isDeleting,
  onDelete,
}: AdminConcertCardProps) {
  return (
    <Card className="min-w-0 gap-0 rounded-[8px] border border-panel-border py-0 shadow-none ring-0">
      <CardHeader className="px-4 pt-5 pb-0 sm:px-6 md:px-7.5 md:pt-7.75">
        <CardTitle className="border-b border-panel-border pb-4 text-xl font-bold leading-tight text-brand-action sm:text-2xl md:pb-4.75">
          {concert.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pt-4 pb-5 sm:px-6 md:px-7.5 md:pt-5 md:pb-7.25">
        <p className="max-w-198.75 text-base leading-7 text-foreground sm:text-lg md:text-xl md:leading-[1.42]">
          {concert.description}
        </p>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between md:mt-6.5 md:gap-5">
          <div className="flex items-center gap-3 text-lg text-foreground md:text-xl">
            <UserRoundIcon aria-hidden />
            <span>{concert.availableSeats.toLocaleString()}</span>
          </div>

          <Button
            type="button"
            className="h-11 w-full rounded-[3px] bg-danger text-lg font-bold text-brand-foreground hover:bg-danger/90 sm:w-29.5"
            disabled={isDeleting}
            onClick={onDelete}
          >
            {isDeleting ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2Icon data-icon="inline-start" />
            )}
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
