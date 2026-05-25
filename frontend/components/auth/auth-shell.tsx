import type { ReactNode } from "react"

import { BrandMark } from "@/components/brand-mark"

interface AuthShellProps {
  children: ReactNode
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="grid min-h-screen bg-auth-page lg:grid-cols-2">
      <section className="flex min-h-[360px] flex-col justify-between bg-brand px-10 py-12 text-brand-foreground sm:px-20 sm:py-[90px] lg:min-h-screen">
        <BrandMark inverted className="text-2xl sm:text-[30px]" />
        <div className="max-w-[430px]">
          <blockquote className="text-2xl font-bold leading-[1.35] sm:text-[30px]">
            &ldquo;Powering the tools that power the team.&rdquo;
          </blockquote>
          <p className="mt-8 text-sm leading-6 text-brand-foreground">
            Lorem ipsum dolor sit amet consectetur. Elit purus nam gravida
            porttitor nibh urna sit ornare a. Proin dolor morbi id ornare aenean
            non
          </p>
        </div>
      </section>
      <section className="flex min-h-screen items-center justify-center bg-auth-page px-8 py-12">
        {children}
      </section>
    </main>
  )
}
