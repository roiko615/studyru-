"use client"
import { Whiteboard } from "@/components/whiteboard"
import { useLanguage } from "@/hooks/use-language"

export default function WhiteboardPage() {
  const { t } = useLanguage()
  return (
    <div className="h-full flex flex-col space-y-6">
       <div className="space-y-1">
         <h1 className="text-3xl font-bold">{t.sidebar.whiteboard}</h1>
         <p className="text-muted-foreground">{t.whiteboard.description}</p>
      </div>
      <Whiteboard />
    </div>
  )
}

    