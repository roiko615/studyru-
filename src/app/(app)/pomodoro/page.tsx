"use client"
import { PomodoroTimer } from "@/components/pomodoro-timer"
import { useLanguage } from "@/hooks/use-language"

export default function PomodoroPage() {
  const { t } = useLanguage()
  return (
    <div className="flex flex-col items-center pt-10">
        <h1 className="text-3xl font-bold mb-6">{t.sidebar.pomodoro}</h1>
        <p className="text-muted-foreground mb-8 max-w-md text-center">{t.pomodoro.description}</p>
        <PomodoroTimer />
    </div>
  )
}
