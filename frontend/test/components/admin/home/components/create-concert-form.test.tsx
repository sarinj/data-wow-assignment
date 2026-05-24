import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { CreateConcertForm } from "@/components/admin/home/components/create-concert-form"

describe("CreateConcertForm", () => {
  it("submits trimmed valid concert values", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<CreateConcertForm isLoading={false} onSubmit={onSubmit} />)

    await user.clear(screen.getByLabelText("Concert Name"))
    await user.type(screen.getByLabelText("Concert Name"), "  Free Night Live  ")
    await user.clear(screen.getByLabelText("Total of seat"))
    await user.type(screen.getByLabelText("Total of seat"), "250")
    await user.clear(screen.getByLabelText("Description"))
    await user.type(
      screen.getByLabelText("Description"),
      "A free concert night with local artists.",
    )
    await user.click(screen.getByRole("button", { name: "Save" }))

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        {
          name: "Free Night Live",
          description: "A free concert night with local artists.",
          totalSeats: 250,
        },
        expect.anything(),
      )
    })
  })

  it("shows validation errors and blocks invalid submissions", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<CreateConcertForm isLoading={false} onSubmit={onSubmit} />)

    await user.clear(screen.getByLabelText("Concert Name"))
    await user.clear(screen.getByLabelText("Description"))
    await user.click(screen.getByRole("button", { name: "Save" }))

    expect(await screen.findByText("Concert name must be at least 2 characters.")).toBeInTheDocument()
    expect(screen.getByText("Description must be at least 10 characters.")).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("disables submission while loading", () => {
    render(<CreateConcertForm isLoading onSubmit={vi.fn()} />)

    expect(screen.getByRole("button", { name: /Save/ })).toBeDisabled()
  })
})
