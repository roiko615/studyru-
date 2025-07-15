"use client"
import { useState, useRef } from "react"
import { transcribeAudioToText } from "@/lib/genkit/flows/transcribe-audio-to-text"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Mic, Upload, FileAudio } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Separator } from "@/components/ui/separator"
import { useLanguage } from "@/hooks/use-language"

export function TranscribeClient() {
  const { t } = useLanguage()
  const [file, setFile] = useState<File | null>(null)
  const [transcription, setTranscription] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      if (e.target.files[0].size > 4 * 1024 * 1024) { // 4MB limit
        toast({
          title: t.transcribe.toasts.fileTooLarge.title,
          description: t.transcribe.toasts.fileTooLarge.description,
          variant: "destructive"
        })
        return
      }
      setFile(e.target.files[0])
      setTranscription("")
    }
  }
  
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  }

  const handleSubmit = async () => {
    if (!file) {
      toast({
        title: t.transcribe.toasts.error.title,
        description: t.transcribe.toasts.error.noFile,
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    setTranscription("")

    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = async () => {
      const audioDataUri = reader.result as string
      try {
        const result = await transcribeAudioToText({ audioDataUri })
        setTranscription(result.transcription)
      } catch (error) {
        console.error(error)
        toast({
          title: t.transcribe.toasts.error.title,
          description: t.transcribe.toasts.error.failed,
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }
    reader.onerror = (error) => {
        console.error("FileReader error: ", error)
        toast({
          title: t.transcribe.toasts.error.title,
          description: t.transcribe.toasts.error.fileRead,
          variant: "destructive",
        })
        setIsLoading(false)
    }
  }

  return (
    <Card className="shadow-strong">
      <CardHeader>
        <CardTitle>{t.sidebar.transcribe}</CardTitle>
        <CardDescription>{t.transcribe.cardDescription}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input type="file" ref={fileInputRef} onChange={handleFileChange} accept="audio/*" className="hidden"/>
        <Button variant="outline" onClick={handleUploadClick} disabled={isLoading}>
            <Upload className="mr-2 h-4 w-4"/>
            {file ? t.transcribe.changeFile : t.transcribe.selectFile}
        </Button>

        {file && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground p-2 border rounded-md">
                <FileAudio className="h-5 w-5"/>
                <span>{file.name}</span>
            </div>
        )}

        <Button onClick={handleSubmit} disabled={isLoading || !file}>
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Mic className="mr-2 h-4 w-4" />
          )}
          {t.transcribe.buttonText}
        </Button>
        
        {(isLoading || transcription) && (
          <div className="mt-6 space-y-4">
            <Separator />
            <div>
              <h3 className="text-lg font-semibold mb-2">{t.transcribe.transcriptionLabel}</h3>
               {isLoading ? (
                 <div className="p-4 bg-muted rounded-md space-y-2">
                    <div className="h-4 bg-muted-foreground/20 rounded w-3/4 animate-pulse"></div>
                    <div className="h-4 bg-muted-foreground/20 rounded w-full animate-pulse"></div>
                    <div className="h-4 bg-muted-foreground/20 rounded w-1/2 animate-pulse"></div>
                 </div>
              ) : (
                <Textarea
                    value={transcription}
                    readOnly
                    className="min-h-[200px] text-base bg-muted"
                />
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
