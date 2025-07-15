// This is a new file
"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { db } from "@/lib/firebase/firebase"
import { collection, query, where, getDocs, doc, updateDoc, arrayUnion, onSnapshot, getDoc, arrayRemove } from "firebase/firestore"
import { useLanguage } from "@/hooks/use-language"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Loader2, UserPlus, Search, MessageSquare, UserMinus } from "lucide-react"

interface UserProfile {
  id: string;
  username: string;
  avatarUrl: string;
  friends?: string[];
}

export default function FriendsPage() {
  const { t } = useLanguage()
  const { user } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<UserProfile[]>([])
  const [friends, setFriends] = useState<UserProfile[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isLoadingFriends, setIsLoadingFriends] = useState(true)

  useEffect(() => {
    if (!user) return;
    const profileRef = doc(db, "profiles", user.uid)

    const unsubscribe = onSnapshot(profileRef, async (snap) => {
      if (snap.exists()) {
        const currentUserData = snap.data() as UserProfile
        if (currentUserData.friends && currentUserData.friends.length > 0) {
          const friendsQuery = query(collection(db, "profiles"), where("__name__", "in", currentUserData.friends))
          const friendsSnap = await getDocs(friendsQuery)
          const friendsList = friendsSnap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))
          setFriends(friendsList)
        } else {
            setFriends([])
        }
      }
      setIsLoadingFriends(false)
    }, () => {
        setIsLoadingFriends(false)
    })

    return () => unsubscribe()
  }, [user])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim() || !user) return
    setIsSearching(true)
    setSearchResults([])

    try {
      const q = query(
        collection(db, "profiles"),
        where("username", ">=", searchQuery),
        where("username", "<=", searchQuery + '\uf8ff')
      )
      const querySnapshot = await getDocs(q)
      const users = querySnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as UserProfile))
        .filter(u => u.id !== user.uid) // Exclude self from search results
      setSearchResults(users)
    } catch (error) {
      console.error("Error searching users: ", error)
    } finally {
      setIsSearching(false)
    }
  }

  const handleAddFriend = async (friendId: string) => {
    if (!user) return;
    try {
        const currentUserRef = doc(db, "profiles", user.uid)
        await updateDoc(currentUserRef, { friends: arrayUnion(friendId) })

        const friendRef = doc(db, "profiles", friendId)
        await updateDoc(friendRef, { friends: arrayUnion(user.uid) })

        toast({ title: t.friends.toasts.success.title, description: t.friends.toasts.success.friendAdded })
        setSearchResults([])
        setSearchQuery("")

    } catch (error) {
        console.error("Error adding friend: ", error)
        toast({ title: t.friends.toasts.error.title, description: t.friends.toasts.error.addFailed, variant: "destructive" })
    }
  }

  const handleRemoveFriend = async (friendId: string) => {
    if (!user) return;
    try {
      const currentUserRef = doc(db, "profiles", user.uid)
      await updateDoc(currentUserRef, { friends: arrayRemove(friendId) })

      const friendRef = doc(db, "profiles", friendId)
      await updateDoc(friendRef, { friends: arrayRemove(user.uid) })

      toast({ title: t.friends.toasts.success.title, description: t.friends.toasts.success.friendRemoved })
    } catch (error) {
        console.error("Error removing friend: ", error)
        toast({ title: t.friends.toasts.error.title, description: t.friends.toasts.error.removeFailed, variant: "destructive" })
    }
  };


  const handleStartChat = async (friendId: string) => {
    if (!user) return;
    const chatId = [user.uid, friendId].sort().join('_');
    router.push(`/chat/${chatId}`);
  };

  const isFriend = (userId: string) => friends.some(f => f.id === userId)

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t.friends.title}</h1>
      <p className="text-muted-foreground">{t.friends.description}</p>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="shadow-strong">
          <CardHeader>
            <CardTitle>{t.friends.addFriend}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="flex gap-2">
              <Input
                placeholder={t.friends.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={!user}
              />
              <Button type="submit" disabled={isSearching || !user}>
                {isSearching ? <Loader2 className="animate-spin" /> : <Search />}
              </Button>
            </form>
            <div className="mt-4 space-y-2 max-h-60 overflow-y-auto">
              {isSearching && <div className="flex justify-center"><Loader2 className="animate-spin" /></div>}
              {searchResults.length > 0 && searchResults.map(u => (
                <div key={u.id} className="flex items-center justify-between p-2 rounded-md border">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={u.avatarUrl} />
                      <AvatarFallback>{u.username[0]}</AvatarFallback>
                    </Avatar>
                    <span>{u.username}</span>
                  </div>
                  {!isFriend(u.id) && (
                     <Button size="sm" onClick={() => handleAddFriend(u.id)}><UserPlus className="mr-2 h-4 w-4" />{t.friends.addFriend}</Button>
                  )}
                </div>
              ))}
               {searchResults.length === 0 && !isSearching && searchQuery && (
                    <p className="text-sm text-muted-foreground text-center pt-4">{t.friends.toasts.error.notFound}</p>
                )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-strong">
          <CardHeader>
            <CardTitle>{t.friends.myFriends}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingFriends ? (
              <div className="flex justify-center"><Loader2 className="animate-spin" /></div>
            ) : friends.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {friends.map(friend => (
                  <div key={friend.id} className="flex items-center justify-between p-2 rounded-md border hover:bg-muted/50">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={friend.avatarUrl} />
                        <AvatarFallback>{friend.username[0]}</AvatarFallback>
                      </Avatar>
                      <span>{friend.username}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleStartChat(friend.id)}>
                            <MessageSquare className="mr-2 h-4 w-4"/> {t.friends.startChatting}
                        </Button>
                        <Button variant="destructive" size="icon" onClick={() => handleRemoveFriend(friend.id)}>
                            <UserMinus className="h-4 w-4" />
                        </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">{t.friends.noFriends}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
