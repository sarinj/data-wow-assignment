import { UserRoundIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import type { Concert } from "@/api/concert/interface"
import { cn } from "@/lib/utils"

interface ConcertCardProps {
  concert: Concert
  isReserved: boolean
  isReservePending: boolean
  isCancelPending: boolean
  onReserve: () => void
  onCancel: () => void
}

export function ConcertCard({
  concert,
  isReserved,
  isReservePending,
  isCancelPending,
  onReserve,
  onCancel,
}: ConcertCardProps) {
  const isPending = isReservePending || isCancelPending

  return (
    <Card className="min-w-0 gap-0 rounded-[5px] border border-panel-border py-0 shadow-none ring-0">
      <CardHeader className="px-4 pt-5 pb-0 sm:px-6 md:px-[30px] md:pt-[31px]">
        <CardTitle className="border-b border-panel-border pb-4 text-2xl font-bold leading-tight text-brand-action sm:text-[30px] md:pb-[19px]">
          {concert.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pt-4 pb-5 sm:px-6 md:px-[30px] md:pt-5 md:pb-[31px]">
        <p className="max-w-[795px] text-base leading-7 text-foreground sm:text-lg md:text-xl md:leading-[1.42]">
          {concert.description}
        </p>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between md:mt-[26px] md:gap-5">
          <div className="flex items-center gap-3 text-lg text-foreground md:text-xl">
            <UserRoundIcon aria-hidden />
            <span>{concert.availableSeats.toLocaleString()}</span>
          </div>

          <Button
            type="button"
            className={cn(
              "h-12 w-full rounded-[3px] text-lg font-bold text-brand-foreground sm:w-[124px]",
              isReserved
                ? "bg-reservation-cancel hover:bg-reservation-cancel/90"
                : "bg-brand-action hover:bg-brand-action/90",
            )}
            disabled={isPending}
            onClick={isReserved ? onCancel : onReserve}
          >
            {isPending && <Spinner data-icon="inline-start" />}
            {isReserved ? "Cancel" : "Reserve"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
