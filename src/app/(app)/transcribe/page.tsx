"use client"
import { TranscribeClient } from "@/components/transcribe-client"
import { useLanguage } from "@/hooks/use-language"

export default function TranscribePage() {
  const { t } = useLanguage()
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t.sidebar.transcribe}</h1>
      <TranscribeClient />
    </div>
  )
}
