// This is a new file
"use client"

import { useState, useEffect, useRef } from "react"
import { useParams } from "next/navigation"
import { db } from "@/lib/firebase/firebase"
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, getDoc, Timestamp } from "firebase/firestore"
import { useLanguage } from "@/hooks/use-language"
import { useAuth } from "@/hooks/use-auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Loader2, Send } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

interface Message {
  id: string;
  text: string;
  senderId: string;
  createdAt: Timestamp;
}

interface UserProfile {
    id: string;
    username: string;
    avatarUrl: string;
}

export default function ChatPage() {
  const { t } = useLanguage()
  const { user } = useAuth()
  const params = useParams()
  const chatId = params.chatId as string
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [friendProfile, setFriendProfile] = useState<UserProfile | null>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  const friendId = chatId.split('_').filter(id => id !== user?.uid)[0];

  useEffect(() => {
    if (!chatId || !user?.uid) return;

    const fetchFriendProfile = async () => {
        if (!friendId) return;
        const friendRef = doc(db, "profiles", friendId);
        const friendSnap = await getDoc(friendRef);
        if (friendSnap.exists()) {
            setFriendProfile({ id: friendSnap.id, ...friendSnap.data() } as UserProfile);
        }
    }
    fetchFriendProfile();

    const messagesQuery = query(collection(db, "chats", chatId, "messages"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(messagesQuery, (querySnapshot) => {
      const msgs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      setMessages(msgs);
      setIsLoading(false);
    }, () => {
        setIsLoading(false)
    });

    return () => unsubscribe();
  }, [chatId, friendId, user?.uid]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollableNode = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (scrollableNode) {
            scrollableNode.scrollTo({ top: scrollableNode.scrollHeight, behavior: 'smooth' });
        }
    }
  }, [messages]);


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatId || !user?.uid) return;

    await addDoc(collection(db, "chats", chatId, "messages"), {
      text: newMessage,
      senderId: user.uid,
      createdAt: serverTimestamp(),
    });

    setNewMessage("");
  };

  if (isLoading) {
    return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">{t.chat.loading}</span>
        </div>
    )
  }

  return (
    <Card className="h-full flex flex-col shadow-strong">
        <CardHeader className="border-b">
            <div className="flex items-center gap-3">
                <Avatar>
                    <AvatarImage src={friendProfile?.avatarUrl} />
                    <AvatarFallback>{friendProfile?.username[0]}</AvatarFallback>
                </Avatar>
                <CardTitle>{friendProfile?.username || "Chat"}</CardTitle>
            </div>
        </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 p-4">
        <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
            <div className="space-y-4">
            {messages.length === 0 ? (
                <div className="text-center text-muted-foreground py-10">{t.chat.noMessages}</div>
            ) : (
                messages.map((message) => (
                    <div key={message.id} className={`flex items-end gap-2 ${message.senderId === user?.uid ? 'justify-end' : ''}`}>
                         {message.senderId !== user?.uid && (
                            <Avatar className="w-8 h-8">
                                <AvatarImage src={friendProfile?.avatarUrl} />
                                <AvatarFallback>{friendProfile?.username[0]}</AvatarFallback>
                            </Avatar>
                         )}
                         <div className={`rounded-lg p-2 px-3 max-w-[70%] ${message.senderId === user?.uid ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                            <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                         </div>
                    </div>
                ))
            )}
            </div>
        </ScrollArea>
        <form onSubmit={handleSendMessage} className="flex gap-2 pt-4 border-t">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={t.chat.placeholder}
            className="flex-1"
            autoComplete="off"
            disabled={!user}
          />
          <Button type="submit" disabled={!newMessage.trim() || !user} aria-label={t.chat.send}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
