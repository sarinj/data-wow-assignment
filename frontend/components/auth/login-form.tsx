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
import { ROLE, type Role } from "@/api/auth/interface"
import { loginSchema, type LoginFormValues } from "@/lib/validations/auth"

interface LoginFormProps {
  isLoading?: boolean
  selectedRole: Role
  onSubmit: (values: LoginFormValues) => void
}

export function LoginForm({
  isLoading = false,
  selectedRole,
  onSubmit,
}: LoginFormProps) {
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex w-full max-w-[402px] flex-col"
    >
      <h1 className="mb-8 text-center text-2xl font-bold leading-none text-foreground sm:mb-9 sm:text-[30px]">
        Login
      </h1>
      <FieldGroup className="gap-7">
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name} className="text-[20px]">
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
                className="text-base font-normal"
              >
                Password
              </FieldLabel>
              <PasswordInput
                {...field}
                id={field.name}
                autoComplete="current-password"
                placeholder="Enter your Password"
                invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      <Button
        type="submit"
        className="mt-7 h-[47px] rounded-[3px] bg-brand-action text-[20px] font-bold text-brand-foreground hover:bg-brand-action/90 sm:text-lg"
        disabled={isLoading}
      >
        {isLoading && <Spinner data-icon="inline-start" />}
        Login as {selectedRole === ROLE.ADMIN ? "Administrator" : "User"}
      </Button>

      <p className="mt-8 text-center text-base">
        Don&apos;t have an account?{" "}
        <Link
          href={`/signup?role=${selectedRole}`}
          className="text-brand-action hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  )
}
