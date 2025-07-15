"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { MainSidebar } from "@/components/main-sidebar"
import Link from "next/link"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/components/auth-provider"
import { useAuth } from "@/hooks/use-auth"
import { auth, db } from "@/lib/firebase/firebase"
import { doc, getDoc } from "firebase/firestore"
import { LanguageProvider, useLanguage, Language } from "@/hooks/use-language"
import { Loader2 } from "lucide-react"

function AppLayoutContent({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage()
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/login');
  };

  return (
    <SidebarProvider>
    <MainSidebar />
    <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6 sticky top-0 z-10">
        <SidebarTrigger className="md:hidden" />
        <div className="w-full flex-1">
            {/* Can add search bar here later */}
        </div>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
                <Avatar>
                <AvatarImage src={profile?.avatarUrl} alt={user?.displayName || "User"} />
                <AvatarFallback>{user?.displayName?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                </Avatar>
                <span className="sr-only">Toggle user menu</span>
            </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
            <DropdownMenuLabel>{user?.displayName || t.appLayout.myAccount}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link href="/profile">{t.appLayout.profile}</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/settings">{t.appLayout.settings}</Link></DropdownMenuItem>
            <DropdownMenuItem>{t.appLayout.support}</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>{t.appLayout.logout}</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
        </header>
        <main className="flex-1 p-4 lg:p-6 bg-background">
            {loading ? (
                <div className="flex h-full w-full items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            ) : children }
        </main>
    </SidebarInset>
    </SidebarProvider>
  )
}

function ProtectedLayout({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [initialLanguage, setInitialLanguage] = useState<Language>('en');
    const [langLoading, setLangLoading] = useState(true);

    useEffect(() => {
        if (!loading && !user) {
            router.replace('/login');
        }
    }, [user, loading, router]);

    useEffect(() => {
      const fetchLanguagePreference = async () => {
        if (user) {
          try {
            const profileRef = doc(db, "profiles", user.uid);
            const profileSnap = await getDoc(profileRef);
            if (profileSnap.exists()) {
              const profileData = profileSnap.data();
              if (profileData.language) {
                setInitialLanguage(profileData.language);
              }
            }
          } catch (error) {
            console.error("Failed to fetch language preference:", error);
          } finally {
            setLangLoading(false);
          }
        } else if (!loading) {
            // If there's no user and we are not loading, we can stop loading language
            setLangLoading(false);
        }
      };

      fetchLanguagePreference();
    }, [user, loading]);

    if (loading || langLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin" />
            </div>
        );
    }
    
    if (!user) {
        return null; // or a login page, but redirection is handled above
    }

    return (
        <LanguageProvider initialLanguage={initialLanguage}>
            <AppLayoutContent>{children}</AppLayoutContent>
        </LanguageProvider>
    );
}


export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
    >
      <AuthProvider>
          <ProtectedLayout>{children}</ProtectedLayout>
      </AuthProvider>
    </ThemeProvider>
  )
}
