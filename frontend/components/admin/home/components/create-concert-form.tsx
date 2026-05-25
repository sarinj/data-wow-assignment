"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { SaveIcon, UserRoundIcon } from "lucide-react"
import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import {
  type CreateConcertFormInput,
  createConcertSchema,
  type CreateConcertFormValues,
} from "@/lib/validations/concerts"

interface CreateConcertFormProps {
  isLoading: boolean
  onSubmit: (values: CreateConcertFormValues) => void
}

export function CreateConcertForm({
  isLoading,
  onSubmit,
}: CreateConcertFormProps) {
  const form = useForm<
    CreateConcertFormInput,
    undefined,
    CreateConcertFormValues
  >({
    resolver: zodResolver(createConcertSchema),
    defaultValues: {
      name: "",
      description: "",
      totalSeats: 500,
    },
  })

  return (
    <Card className="min-w-0 gap-0 rounded-[5px] border border-panel-border py-0 shadow-none ring-0">
      <CardHeader className="px-4 pt-5 pb-0 sm:px-6 md:px-7.5 md:pt-7.75">
        <CardTitle className="border-b border-panel-border pb-4 text-2xl font-bold leading-tight text-brand-action sm:text-[30px] md:pb-4.75">
          Create
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pt-4 pb-5 sm:px-6 md:px-7.5 md:pt-5 md:pb-7.25">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="grid gap-5 lg:grid-cols-2">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel
                    htmlFor={field.name}
                    className="text-base font-normal sm:text-lg md:text-xl"
                  >
                    Concert Name
                  </FieldLabel>
                  <InputGroup className="h-9.5 rounded-[3px] border-auth-input bg-card">
                    <InputGroupInput
                      {...field}
                      id={field.name}
                      placeholder="Please input concert name"
                      aria-invalid={fieldState.invalid}
                    />
                  </InputGroup>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="totalSeats"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel
                    htmlFor={field.name}
                    className="text-base font-normal sm:text-lg md:text-xl"
                  >
                    Total of seat
                  </FieldLabel>
                  <InputGroup className="h-9.5 rounded-[3px] border-auth-input bg-card">
                    <InputGroupInput
                      name={field.name}
                      ref={field.ref}
                      id={field.name}
                      type="number"
                      min={1}
                      value={normalizeInputValue(field.value)}
                      onBlur={field.onBlur}
                      onChange={field.onChange}
                      placeholder="500"
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon align="inline-end">
                      <UserRoundIcon />
                    </InputGroupAddon>
                  </InputGroup>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="lg:col-span-2"
                >
                  <FieldLabel
                    htmlFor={field.name}
                    className="text-base font-normal sm:text-lg md:text-xl"
                  >
                    Description
                  </FieldLabel>
                  <InputGroup className="min-h-19 rounded-[3px] border-auth-input bg-card">
                    <InputGroupTextarea
                      {...field}
                      id={field.name}
                      rows={3}
                      placeholder="Please input description"
                      aria-invalid={fieldState.invalid}
                    />
                  </InputGroup>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <div className="mt-6 flex justify-end">
            <Button
              type="submit"
              className="h-11 w-full rounded-[3px] bg-brand-action text-lg font-bold text-brand-foreground hover:bg-brand-action/90 sm:w-29.5"
              disabled={isLoading}
            >
              {isLoading ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <SaveIcon data-icon="inline-start" />
              )}
              Save
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function normalizeInputValue(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? value : ""
}
