export interface Concert {
  id: string
  name: string
  description: string
  totalSeats: number
  reservedSeats: number
  availableSeats: number
  createdAt: string
  updatedAt: string
}

export interface CreateConcertPayload {
  name: string
  description: string
  totalSeats: number
}
