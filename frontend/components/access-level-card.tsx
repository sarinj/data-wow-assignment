import type { LucideIcon } from "lucide-react"
import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface AccessLevelCardProps {
  title: string
  description: string
  href: string
  cta: string
  icon: LucideIcon
  featured?: boolean
}

export function AccessLevelCard({
  title,
  description,
  href,
  cta,
  icon: Icon,
  featured = false,
}: AccessLevelCardProps) {
  return (
    <Card
      className={cn(
        "min-h-120 rounded-lg border-0",
        featured ? "bg-brand text-brand-foreground" : "bg-card text-brand",
      )}
    >
      <CardContent className="flex h-full flex-col justify-center px-16 py-14">
        <Icon
          aria-hidden
          className={cn(
            "mb-8 size-16 stroke-[2.7]",
            featured ? "text-brand-foreground" : "text-brand",
          )}
        />
        <h2
          className={cn("text-[28px] font-bold leading-tight", {
            "text-brand-foreground": featured,
            "text-brand": !featured,
          })}
        >
          {title}
        </h2>
        <p
          className={cn(
            "mt-7 max-w-75 text-sm leading-6",
            featured ? "text-brand-foreground" : "text-brand",
          )}
        >
          {description}
        </p>
        <Link href={href}>
          <Button
            className={cn(
              buttonVariants({ size: "lg" }),
              "mt-16 h-12 w-full max-w-74 rounded-[3px] text-lg font-bold",
              {
                "bg-brand-foreground text-brand hover:bg-white hover:text-brand":
                  featured,
                " bg-brand text-brand-foreground hover:bg-brand/90": !featured,
              },
            )}
          >
            {cta}
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
