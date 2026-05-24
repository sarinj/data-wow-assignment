"use client"

import { EyeIcon, EyeOffIcon, LockKeyholeIcon } from "lucide-react"
import { type ComponentProps, useState } from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

interface PasswordInputProps
  extends Omit<ComponentProps<typeof InputGroupInput>, "type"> {
  invalid?: boolean
}

export function PasswordInput({ invalid, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)

  return (
    <InputGroup className="h-[38px] rounded-[3px] border-auth-input bg-card">
      <InputGroupInput
        type={visible ? "text" : "password"}
        aria-invalid={invalid}
        {...props}
      />
      <InputGroupAddon align="inline-start">
        <LockKeyholeIcon />
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          aria-label={visible ? "Hide password" : "Show password"}
          size="icon-xs"
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeIcon /> : <EyeOffIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
