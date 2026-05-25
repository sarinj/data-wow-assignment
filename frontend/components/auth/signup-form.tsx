"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { UserRoundIcon } from "lucide-react"
import Link from "next/link"
import { Controller, useForm } from "react-hook-form"

import { PasswordInput } from "@/components/auth/password-input"
import { Button } from "@/components/ui/button"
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
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import type { Role } from "@/api/auth/interface"
import { registerSchema, type RegisterFormValues } from "@/lib/validations/auth"

interface SignupFormProps {
  isLoading?: boolean
  selectedRole: Role
  onSubmit: (values: RegisterFormValues) => void
}

export function SignupForm({
  isLoading = false,
  selectedRole,
  onSubmit,
}: SignupFormProps) {
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  })

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex w-full max-w-[402px] flex-col"
    >
      <h1 className="mb-8 text-center text-2xl font-bold leading-none text-foreground sm:mb-9 sm:text-[30px]">
        Sign Up
      </h1>
      <FieldGroup className="gap-7">
        <Controller
          name="fullName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-base font-normal sm:text-xl"
              >
                Full name
              </FieldLabel>
              <InputGroup className="h-[38px] rounded-[3px] border-auth-input bg-card">
                <InputGroupInput
                  {...field}
                  id={field.name}
                  autoComplete="name"
                  placeholder="Enter your Full Name"
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon align="inline-start">
                  <UserRoundIcon />
                </InputGroupAddon>
              </InputGroup>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-base font-normal sm:text-xl"
              >
                Email
              </FieldLabel>
              <InputGroup className="h-[38px] rounded-[3px] border-auth-input bg-card">
                <InputGroupInput
                  {...field}
                  id={field.name}
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your Email Address"
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon align="inline-start">
                  <UserRoundIcon />
                </InputGroupAddon>
              </InputGroup>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-base font-normal sm:text-xl"
              >
                Password
              </FieldLabel>
              <PasswordInput
                {...field}
                id={field.name}
                autoComplete="new-password"
                placeholder="Create a Password"
                invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="confirmPassword"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-base font-normal sm:text-xl"
              >
                Confirm Password
              </FieldLabel>
              <PasswordInput
                {...field}
                id={field.name}
                autoComplete="new-password"
                placeholder="Re-enter your Password"
                invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      <Button
        type="submit"
        className="mt-7 h-[47px] rounded-[3px] bg-brand-action text-base font-bold text-brand-foreground hover:bg-brand-action/90 sm:text-lg"
        disabled={isLoading}
      >
        {isLoading && <Spinner data-icon="inline-start" />}
        Create an account
      </Button>

      <p className="mt-8 text-center text-base">
        Already have an account?{" "}
        <Link
          href={`/login?role=${selectedRole}`}
          className="text-brand-action hover:underline"
        >
          Login
        </Link>
      </p>
    </form>
  )
}
