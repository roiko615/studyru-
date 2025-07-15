"use client"
import { useState, useRef, useEffect } from "react"
import { answerQuestions } from "@/lib/genkit/flows/answer-questions"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Loader2, Send } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useLanguage } from "@/hooks/use-language"

interface Message {
    role: 'user' | 'ai';
    content: string;
}

export function QaClient() {
  const { t } = useLanguage()
  const [question, setQuestion] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim()) return

    const userMessage: Message = { role: 'user', content: question };
    setMessages(prev => [...prev, userMessage]);
    const currentQuestion = question;
    setQuestion("");
    setIsLoading(true);

    try {
      const result = await answerQuestions({ question: currentQuestion })
      const aiMessage: Message = { role: 'ai', content: result.answer };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error(error)
      toast({
        title: t.qa.toasts.error.title,
        description: t.qa.toasts.error.description,
        variant: "destructive",
      })
      setMessages(prev => prev.slice(0, prev.length -1));
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="flex-1 flex flex-col shadow-strong">
      <CardContent className="flex-1 flex flex-col gap-4 p-4">
        <ScrollArea className="flex-1 pr-4 -mr-4" >
            <div className="space-y-4" ref={scrollAreaRef}>
                {messages.length === 0 && (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                        <p>{t.qa.startConversation}</p>
                    </div>
                )}
                {messages.map((message, index) => (
                    <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                         {message.role === 'ai' && (
                            <Avatar className="w-8 h-8 bg-primary/20 text-primary">
                                <AvatarFallback>AI</AvatarFallback>
                            </Avatar>
                         )}
                         <div className={`rounded-lg p-3 max-w-[80%] ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                         </div>
                         {message.role === 'user' && (
                            <Avatar className="w-8 h-8">
                                <AvatarFallback>U</AvatarFallback>
                            </Avatar>
                         )}
                    </div>
                ))}
            </div>
        </ScrollArea>
        <form onSubmit={handleSubmit} className="flex gap-2 pt-4 border-t">
          <Input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.qa.placeholder}
            className="flex-1"
            disabled={isLoading}
            autoComplete="off"
          />
          <Button type="submit" disabled={isLoading || !question.trim()} aria-label={t.qa.sendButton}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
