"use client"
import { useState, useEffect } from "react"
import { db } from "@/lib/firebase/firebase"
import { collection, addDoc, Timestamp } from "firebase/firestore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Play, Pause, RotateCw } from "lucide-react"
import { useLanguage } from "@/hooks/use-language"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"

const WORK_MINUTES = 25
const BREAK_MINUTES = 5

export function PomodoroTimer() {
  const { t } = useLanguage()
  const { user } = useAuth()
  const { toast } = useToast()
  const [minutes, setMinutes] = useState(WORK_MINUTES)
  const [seconds, setSeconds] = useState(0)
  const [isActive, setIsActive] = useState(false)
  const [isBreak, setIsBreak] = useState(false)

  const saveSession = async () => {
    if (!user) return;
    try {
      await addDoc(collection(db, "pomodoroSessions"), {
        duration: WORK_MINUTES,
        completedAt: Timestamp.now(),
        userId: user.uid,
      });
      toast({
        title: t.pomodoro.sessionSaved,
        description: t.pomodoro.sessionDescription,
      })
    } catch (error) {
      console.error("Error saving pomodoro session: ", error);
      toast({
        title: t.pomodoro.toasts.error.title,
        description: t.pomodoro.toasts.error.saveError,
        variant: "destructive"
      })
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive) {
      interval = setInterval(() => {
        if (seconds > 0) {
          setSeconds((seconds) => seconds - 1)
        } else if (minutes > 0) {
          setMinutes((minutes) => minutes - 1)
          setSeconds(59)
        } else {
          // Timer finished
          if (!isBreak) {
            // Work session finished, save it
            saveSession();
          }
          const newIsBreak = !isBreak
          setIsBreak(newIsBreak)
          setMinutes(newIsBreak ? BREAK_MINUTES : WORK_MINUTES)
          setSeconds(0)
          setIsActive(false)
        }
      }, 1000)
    } else if (!isActive && seconds !== 0) {
       if (interval) clearInterval(interval)
    }
    return () => { if (interval) clearInterval(interval) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, seconds, minutes, isBreak])

  const toggleTimer = () => {
    if (!user) {
        toast({ title: "Please log in", description: "You must be logged in to use the Pomodoro timer.", variant: "destructive"})
        return;
    }
    setIsActive(!isActive)
  }

  const resetTimer = () => {
    setIsActive(false)
    setIsBreak(false)
    setMinutes(WORK_MINUTES)
    setSeconds(0)
  }

  const time = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  return (
    <Card className="w-full max-w-md mx-auto shadow-strong">
      <CardHeader>
        <CardTitle className="text-center text-2xl">
          {isBreak ? t.pomodoro.breakTime : t.pomodoro.focusTime}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        <div className="text-8xl font-bold font-mono text-primary">{time}</div>
        <div className="flex gap-4">
          <Button onClick={toggleTimer} size="lg" className="w-32">
            {isActive ? <Pause className="mr-2" /> : <Play className="mr-2" />}
            {isActive ? t.pomodoro.pause : t.pomodoro.start}
          </Button>
          <Button onClick={resetTimer} size="lg" variant="outline">
            <RotateCw className="mr-2" />
            {t.pomodoro.reset}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
