"use client"

import { Button } from "@/components/ui/button"
import type { ReactNode } from "react"

interface PageHeaderProps {
  title: string
  description?: string
  action?: {
    label: string
    icon?: ReactNode
    onClick: () => void
  }
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      {action && (
        <div className="flex items-center gap-2">
          <Button onClick={action.onClick} className="flex items-center gap-1">
            {action.icon}
            <span>{action.label}</span>
          </Button>
        </div>
      )}
    </div>
  )
}
