import { cn } from "@/lib/utils"

interface BrandMarkProps {
  inverted?: boolean
  className?: string
}

export function BrandMark({ inverted = false, className }: BrandMarkProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 text-xl font-bold leading-none",
        inverted ? "text-brand-foreground" : "text-brand",
        className
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-5 rounded-full",
          inverted ? "bg-brand-foreground" : "bg-brand"
        )}
      />
      <span>BRAND</span>
    </div>
  )
}
