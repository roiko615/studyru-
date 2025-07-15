"use client"
import { useState, useEffect, useCallback } from "react"
import { db } from "@/lib/firebase/firebase"
import { doc, onSnapshot, setDoc } from "firebase/firestore"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/hooks/use-language"
import { useAuth } from "@/hooks/use-auth"

export default function NotesPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [noteContent, setNoteContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const getNoteDocRef = useCallback(() => {
    if (!user) return null;
    return doc(db, "notes", user.uid);
  }, [user]);

  useEffect(() => {
    const noteRef = getNoteDocRef();
    if (!noteRef) {
        setIsLoading(false);
        return;
    };
    
    setIsLoading(true);
    const unsubscribe = onSnapshot(noteRef, (docSnap) => {
      if (docSnap.exists()) {
        setNoteContent(docSnap.data().content);
      } else {
        // Doc doesn't exist, will be created on first save.
        setNoteContent("");
      }
      setIsLoading(false);
    }, (error) => {
      console.error("Error listening to note: ", error);
      toast({
        title: t.notes.toasts.error.title,
        description: t.notes.toasts.loadError,
        variant: "destructive",
      });
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [getNoteDocRef, toast, t]);

  const handleSaveNote = useCallback(async () => {
    const noteRef = getNoteDocRef();
    if (!noteRef) return;
    
    setIsSaving(true);
    try {
      await setDoc(noteRef, { content: noteContent, updatedAt: new Date(), userId: user?.uid }, { merge: true });
      toast({
        title: t.notes.toasts.success.title,
        description: t.notes.toasts.success.description,
      });
    } catch (error) {
      console.error("Error saving note: ", error);
      toast({
        title: t.notes.toasts.error.title,
        description: t.notes.toasts.saveError,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  }, [noteContent, getNoteDocRef, toast, t, user]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t.sidebar.notes}</h1>
      <Card className="shadow-strong">
        <CardHeader>
          <CardTitle>{t.notes.cardTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            {isLoading ? (
                 <div className="flex justify-center items-center h-[400px]">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                 </div>
            ) : (
                <Textarea 
                    placeholder={t.notes.placeholder}
                    className="min-h-[400px] text-base"
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    disabled={isSaving || !user}
                />
            )}
            <Button onClick={handleSaveNote} disabled={isLoading || isSaving || !user}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSaving ? t.notes.saving : t.notes.save}
            </Button>
        </CardContent>
      </Card>
    </div>
  )
}
