
"use client"
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { BrainCircuit, Loader2 } from "lucide-react"
import Link from "next/link"
import { LanguageProvider, useLanguage } from "@/hooks/use-language"
import { useToast } from "@/hooks/use-toast";
import { auth, db } from "@/lib/firebase/firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

function SignupPageContent() {
  const { t, language } = useLanguage()
  const { toast } = useToast()
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update Firebase Auth profile
        await updateProfile(user, { displayName: username });

        // Create user profile in Firestore
        const profileData = {
            username: username,
            bio: t.profile.defaultBio,
            avatarUrl: `https://placehold.co/100x100.png?text=${username[0]}`,
            language: language,
            friends: []
        };
        await setDoc(doc(db, "profiles", user.uid), profileData);

        router.push("/dashboard");

    } catch (error: any) {
        console.error("Signup failed: ", error);
        toast({
            title: t.signup.toasts.error.title,
            description: error.message,
            variant: "destructive"
        });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
           <div className="flex justify-center items-center gap-2 mb-4">
            <BrainCircuit className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">StudyVerse</h1>
          </div>
          <CardTitle>{t.signup.title}</CardTitle>
          <CardDescription>{t.signup.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">{t.signup.username}</Label>
              <Input id="username" type="text" placeholder={t.signup.usernamePlaceholder} required value={username} onChange={e => setUsername(e.target.value)} disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">{t.signup.email}</Label>
              <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={e => setEmail(e.target.value)} disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t.signup.password}</Label>
              <Input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} disabled={isLoading} />
            </div>
             <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t.signup.signUpButton}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            {t.signup.haveAccount}{" "}
            <Link href="/login" className="underline">
              {t.signup.logInLink}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


export default function SignupPage() {
  return (
    <LanguageProvider initialLanguage="ja">
      <SignupPageContent />
    </LanguageProvider>
  )
}
