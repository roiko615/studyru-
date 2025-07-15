
"use client"
import { useState, useEffect, useRef } from "react";
import { db } from "@/lib/firebase/firebase";
import { collection, doc, getDoc, getDocs, setDoc, query, where } from "firebase/firestore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { useLanguage, Language } from "@/hooks/use-language";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

interface ProfileData {
  username: string;
  bio: string;
  avatarUrl: string;
  language?: Language;
}

interface Task {
  id: string;
  text: string;
  completed: boolean;
  userId: string;
}

interface PomodoroSession {
    duration: number;
    userId: string;
}

export default function ProfilePage() {
  const { toast } = useToast();
  const { user, profile: authProfile, loading: authLoading, setProfile: setAuthProfile } = useAuth();
  const { t } = useLanguage();
  const [profile, setProfile] = useState<ProfileData>({ username: "", bio: "", avatarUrl: "", language: "en" });
  const [taskStats, setTaskStats] = useState({ completed: 0, total: 0 });
  const [focusTime, setFocusTime] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (authProfile) {
        setProfile(authProfile);
    }
  }, [authProfile])

  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      setIsLoading(true);
      try {
        // Fetch tasks
        const tasksCollection = collection(db, "tasks");
        const tasksQuery = query(tasksCollection, where("userId", "==", user.uid));
        const taskSnapshot = await getDocs(tasksQuery);
        const tasksList = taskSnapshot.docs.map(doc => ({id: doc.id, ...doc.data()} as Task));
        const completed = tasksList.filter(task => task.completed).length;
        const total = tasksList.length;
        setTaskStats({ completed, total });
        
        // Fetch pomodoro sessions
        const pomodoroCollection = collection(db, "pomodoroSessions");
        const pomodoroQuery = query(pomodoroCollection, where("userId", "==", user.uid));
        const pomodoroSnapshot = await getDocs(pomodoroQuery);
        const totalMinutes = pomodoroSnapshot.docs
            .reduce((sum, doc) => sum + (doc.data() as PomodoroSession).duration, 0);
        setFocusTime(totalMinutes);

      } catch (error) {
        console.error("Error fetching profile stats: ", error);
        toast({
          title: t.profile.toasts.error.title,
          description: t.profile.toasts.loadError,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, [user, toast, t]);

  const handleSaveChanges = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const profileRef = doc(db, "profiles", user.uid);
      await setDoc(profileRef, profile, { merge: true });
      setAuthProfile(profile); // Update auth context
      toast({
        title: t.profile.toasts.success.title,
        description: t.profile.toasts.success.description,
      });
    } catch (error) {
      console.error("Error saving profile: ", error);
      toast({
        title: t.profile.toasts.error.title,
        description: t.profile.toasts.saveError,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setProfile(prev => ({ ...prev, [id]: value }));
  };

  const handlePictureUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) return;
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);
      if (!UPLOAD_PRESET || !CLOUD_NAME) {
          console.error("Cloudinary upload preset or cloud name is not defined.")
          toast({
              title: t.profile.toasts.error.title,
              description: "Cloudinary configuration is missing.",
              variant: "destructive",
          });
          setIsUploading(false);
          return;
      }
      formData.append("upload_preset", UPLOAD_PRESET);

      try {
        const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
        const response = await fetch(url, {
          method: "POST",
          body: formData,
        });
        const data = await response.json();
        
        if (data.secure_url) {
            const imageUrl = data.secure_url;
            const newProfile = {...profile, avatarUrl: imageUrl};
            setProfile(newProfile);
            setAuthProfile(newProfile); // Update auth context
            const profileRef = doc(db, "profiles", user.uid);
            await setDoc(profileRef, { avatarUrl: imageUrl }, { merge: true });
            toast({
                title: t.profile.toasts.success.title,
                description: t.profile.toasts.pictureSuccess,
            });
        } else {
             throw new Error(data.error?.message || "Cloudinary upload failed.");
        }
      } catch (error) {
         console.error("Error uploading to Cloudinary:", error);
         toast({
          title: t.profile.toasts.error.title,
          description: t.profile.toasts.uploadError,
          variant: "destructive",
        });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const completionPercentage = taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0;
  const focusHours = Math.floor(focusTime / 60);
  const focusMinutes = focusTime % 60;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t.sidebar.profile}</h1>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-strong">
            <CardHeader>
            <CardTitle>{t.profile.info.title}</CardTitle>
            <CardDescription>{t.profile.info.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {authLoading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                      <Label htmlFor="username">{t.profile.info.username}</Label>
                      <Input id="username" value={profile.username} onChange={handleInputChange} disabled={isSaving}/>
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="email">{t.profile.info.email}</Label>
                      <Input id="email" type="email" value={user?.email || ""} disabled />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="bio">{t.profile.info.bio}</Label>
                      <Textarea id="bio" placeholder={t.profile.info.bioPlaceholder} value={profile.bio} onChange={handleInputChange} disabled={isSaving} />
                  </div>
                  <Button onClick={handleSaveChanges} disabled={isSaving || isUploading}>
                    {(isSaving) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isSaving ? t.profile.info.saving : t.profile.info.save}
                  </Button>
                </>
              )}
            </CardContent>
        </Card>
        <div className="space-y-6">
            <Card className="shadow-strong">
                <CardHeader>
                    <CardTitle>{t.profile.picture.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-4">
                    <Avatar className="h-24 w-24">
                        <AvatarImage src={profile.avatarUrl} alt={profile.username} />
                        <AvatarFallback>{profile.username?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                    </Avatar>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                    <Button variant="outline" onClick={handlePictureUploadClick} disabled={isUploading || authLoading}>
                        {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isUploading ? t.profile.picture.uploading : t.profile.picture.change}
                    </Button>
                </CardContent>
            </Card>
             <Card className="shadow-strong">
                <CardHeader>
                    <CardTitle>{t.profile.progress.title}</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center p-4">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between mb-1">
                                    <span className="text-sm font-medium">{t.profile.progress.tasks}</span>
                                    <span className="text-sm text-muted-foreground">{taskStats.completed}/{taskStats.total}</span>
                                </div>
                                <Progress value={completionPercentage} />
                            </div>
                            <div>
                                <div className="flex justify-between mb-1">
                                    <span className="text-sm font-medium">{t.profile.progress.focus}</span>
                                    <span className="text-sm text-muted-foreground">{focusHours}h {focusMinutes}m</span>
                                </div>
                                {/* Simple visual representation, could be a goal-based progress bar later */}
                                <Progress value={(focusTime / (50*60)) * 100} /> 
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  )
}
