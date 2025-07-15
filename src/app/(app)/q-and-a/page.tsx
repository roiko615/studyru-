"use client"
import { QaClient } from "@/components/qa-client"
import { useLanguage } from "@/hooks/use-language"

export default function QAPage() {
  const { t } = useLanguage()

  return (
    <div className="h-full flex flex-col">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{t.sidebar.qa}</h1>
        <p className="text-muted-foreground">{t.qa.description}</p>
      </div>
      <QaClient />
    </div>
  )
}
