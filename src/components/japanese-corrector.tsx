"use client"
import { useState } from "react"
import { correctJapaneseText } from "@/lib/genkit/flows/correct-japanese-text"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Wand2 } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/hooks/use-language"

export function JapaneseCorrector() {
  const { t } = useLanguage()
  const [text, setText] = useState("")
  const [correctedText, setCorrectedText] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) {
      toast({
        title: t.corrector.toasts.error.title,
        description: t.corrector.toasts.error.empty,
        variant: "destructive",
      })
      return
    }
    setIsLoading(true)
    setCorrectedText("")
    try {
      const result = await correctJapaneseText({ text })
      setCorrectedText(result.correctedText)
    } catch (error) {
      console.error(error)
      toast({
        title: t.corrector.toasts.error.title,
        description: t.corrector.toasts.error.failed,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="shadow-strong">
      <CardHeader>
        <CardTitle>{t.corrector.cardTitle}</CardTitle>
        <CardDescription>
          {t.corrector.cardDescription}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.corrector.placeholder}
            className="min-h-[150px] text-base"
            disabled={isLoading}
          />
          <Button type="submit" disabled={isLoading || !text.trim()}>
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-4 w-4" />
            )}
            {t.corrector.buttonText}
          </Button>
        </form>
        {(isLoading || correctedText) && (
          <div className="mt-6 space-y-4">
            <Separator />
            <div>
              <h3 className="text-lg font-semibold mb-2">{t.corrector.correctedTextLabel}</h3>
              {isLoading ? (
                 <div className="p-4 bg-muted rounded-md space-y-2">
                    <div className="h-4 bg-muted-foreground/20 rounded w-3/4 animate-pulse"></div>
                    <div className="h-4 bg-muted-foreground/20 rounded w-full animate-pulse"></div>
                    <div className="h-4 bg-muted-foreground/20 rounded w-1/2 animate-pulse"></div>
                 </div>
              ) : (
                <div className="p-4 bg-muted rounded-md whitespace-pre-wrap">{correctedText}</div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
