"use client"

import { CircleXIcon } from "lucide-react"

import type { Concert } from "@/api/concert/interface"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"

interface DeleteConcertDialogProps {
  concert: Concert
  isDeleting: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function DeleteConcertDialog({
  concert,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteConcertDialogProps) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isDeleting) {
          onCancel()
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100svh-2rem)] w-[calc(100vw-2rem)] max-w-90 overflow-y-auto rounded-[8px] bg-card p-5 text-center shadow-lg sm:p-6"
      >
        <div className="mx-auto flex items-center justify-center rounded-full bg-danger">
          <CircleXIcon
            aria-hidden
            className="size-12 stroke-[2.4] text-white"
          />
        </div>

        <DialogTitle className="mt-4 wrap-break-word text-[20px] font-bold leading-snug text-foreground">
          Are you sure to delete?
          <br />
          &quot;{concert.name}&quot;
        </DialogTitle>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-lg border-panel-border bg-card px-4 py-3 text-[16px] font-normal text-foreground hover:bg-muted"
            disabled={isDeleting}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="h-12 rounded-lg bg-danger px-4 py-3 text-[16px] font-normal text-brand-foreground hover:bg-danger/90"
            disabled={isDeleting}
            onClick={onConfirm}
          >
            {isDeleting && <Spinner data-icon="inline-start" />}
            Yes, Delete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
