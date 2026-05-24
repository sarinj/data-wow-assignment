import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import type { Concert } from "@/api/concert/interface"
import { ConcertCard } from "@/components/home/concert-card"

describe("ConcertCard", () => {
  it("renders concert availability and reserves when not already reserved", async () => {
    const user = userEvent.setup()
    const onReserve = vi.fn()
    const onCancel = vi.fn()

    render(
      <ConcertCard
        concert={createConcert({ availableSeats: 1250 })}
        isReserved={false}
        isReservePending={false}
        isCancelPending={false}
        onReserve={onReserve}
        onCancel={onCancel}
      />,
    )

    expect(screen.getByText("Free Night Live")).toBeInTheDocument()
    expect(screen.getByText("1,250")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Reserve" }))

    expect(onReserve).toHaveBeenCalledTimes(1)
    expect(onCancel).not.toHaveBeenCalled()
  })

  it("cancels when the concert is already reserved", async () => {
    const user = userEvent.setup()
    const onReserve = vi.fn()
    const onCancel = vi.fn()

    render(
      <ConcertCard
        concert={createConcert()}
        isReserved
        isReservePending={false}
        isCancelPending={false}
        onReserve={onReserve}
        onCancel={onCancel}
      />,
    )

    await user.click(screen.getByRole("button", { name: "Cancel" }))

    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onReserve).not.toHaveBeenCalled()
  })

  it("disables the action while a reservation request is pending", async () => {
    const user = userEvent.setup()
    const onReserve = vi.fn()

    render(
      <ConcertCard
        concert={createConcert()}
        isReserved={false}
        isReservePending
        isCancelPending={false}
        onReserve={onReserve}
        onCancel={vi.fn()}
      />,
    )

    const button = screen.getByRole("button", { name: /Reserve/ })

    expect(button).toBeDisabled()
    await user.click(button)
    expect(onReserve).not.toHaveBeenCalled()
  })
})

function createConcert(input: Partial<Concert> = {}): Concert {
  return {
    id: "6a4cf35f-4573-4c6f-8917-82f67db16e19",
    name: "Free Night Live",
    description: "A free concert night with local artists and limited seats.",
    totalSeats: 2000,
    reservedSeats: 750,
    availableSeats: 1250,
    createdAt: "2026-05-20T00:00:00.000Z",
    updatedAt: "2026-05-20T00:00:00.000Z",
    ...input,
  }
}
