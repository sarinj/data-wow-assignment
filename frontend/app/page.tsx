import { MessageSquareTextIcon, UserCogIcon } from "lucide-react"

import { AccessLevelCard } from "@/components/access-level-card"
import { BrandMark } from "@/components/brand-mark"
import { ROLE } from "@/api/auth/interface"

const accessCards = [
  {
    title: "User",
    description:
      "Lorem ipsum dolor sit amet consectetur. Elit purus nam gravida porttitor nibh urna sit ornare a. Proin dolor morbi id ornare aenean non",
    href: `/login?role=${ROLE.USER}`,
    cta: "Enter Workspace",
    icon: MessageSquareTextIcon,
  },
  {
    title: "Administrator",
    description:
      "Lorem ipsum dolor sit amet consectetur. Elit purus nam gravida porttitor nibh urna sit ornare a. Proin dolor morbi id ornare aenean non",
    href: `/login?role=${ROLE.ADMIN}`,
    cta: "Enter Portal",
    icon: UserCogIcon,
    featured: true,
  },
]

export default function Page() {
  return (
    <main>
      <div className="bg-white p-6 sm:p-8 md:p-10">
        <BrandMark />
      </div>
      <div className="min-h-screen bg-access-page px-8 py-10">
        <section className="mx-auto mt-23 flex w-full max-w-242.5 flex-col items-center">
          <div className="text-center">
            <h1 className="text-[38px]  font-bold leading-tight text-foreground">
              Select Access Level
            </h1>
            <p className="mt-2 text-base text-foreground">
              Lorem ipsum dolor sit amet consectetur. Elit purus nam.
            </p>
          </div>

          <div className="mt-12 grid w-full gap-17.5 lg:grid-cols-2">
            {accessCards.map((card) => (
              <AccessLevelCard key={card.title} {...card} />
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
