import { z } from "zod"

export const createConcertSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Concert name must be at least 2 characters.")
    .max(160, "Concert name must be at most 160 characters."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(5000, "Description must be at most 5000 characters."),
  totalSeats: z.coerce
    .number()
    .int("Total seats must be a whole number.")
    .min(1, "Total seats must be at least 1.")
    .max(1000000, "Total seats must be at most 1,000,000."),
})

export type CreateConcertFormValues = z.infer<typeof createConcertSchema>
export type CreateConcertFormInput = z.input<typeof createConcertSchema>
