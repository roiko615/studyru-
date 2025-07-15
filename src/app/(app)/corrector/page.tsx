"use client"
import { JapaneseCorrector } from "@/components/japanese-corrector"
import { useLanguage } from "@/hooks/use-language"

export default function CorrectorPage() {
  const { t } = useLanguage()

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t.sidebar.corrector}</h1>
      <JapaneseCorrector />
    </div>
  )
}
