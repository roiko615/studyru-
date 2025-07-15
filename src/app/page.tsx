"use client"
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BookOpenCheck, BrainCircuit, Users } from 'lucide-react';
import { LanguageProvider, useLanguage } from '@/hooks/use-language';

function LandingPageContent() {
  const { t, setLanguage } = useLanguage()

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <BrainCircuit className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">StudyVerse</h1>
        </div>
        <nav className="flex items-center gap-4">
          <Button variant="ghost" asChild>
            <Link href="/login">{t.landing.login}</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">{t.landing.getStarted}</Link>
          </Button>
        </nav>
      </header>
      <main className="flex-1">
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center py-20 md:py-32">
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight text-foreground">
            {t.landing.hero.title}
          </h2>
          <p className="mt-4 max-w-2xl text-lg md:text-xl text-muted-foreground">
            {t.landing.hero.description}
          </p>
          <div className="mt-8">
            <Button size="lg" asChild>
              <Link href="/signup">{t.landing.hero.cta}</Link>
            </Button>
          </div>
        </section>

        <section className="bg-card py-16">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h3 className="text-3xl font-bold text-foreground">{t.landing.features.title}</h3>
                    <p className="text-muted-foreground mt-2">{t.landing.features.description}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                    <div className="flex flex-col items-center">
                        <div className="p-4 bg-primary/10 rounded-full">
                            <BookOpenCheck className="h-10 w-10 text-primary" />
                        </div>
                        <h4 className="mt-4 text-xl font-semibold">{t.landing.features.organize.title}</h4>
                        <p className="mt-2 text-muted-foreground">{t.landing.features.organize.description}</p>
                    </div>
                    <div className="flex flex-col items-center">
                        <div className="p-4 bg-primary/10 rounded-full">
                            <BrainCircuit className="h-10 w-10 text-primary" />
                        </div>
                        <h4 className="mt-4 text-xl font-semibold">{t.landing.features.ai.title}</h4>
                        <p className="mt-2 text-muted-foreground">{t.landing.features.ai.description}</p>
                    </div>
                    <div className="flex flex-col items-center">
                        <div className="p-4 bg-primary/10 rounded-full">
                            <Users className="h-10 w-10 text-primary" />
                        </div>
                        <h4 className="mt-4 text-xl font-semibold">{t.landing.features.collaborate.title}</h4>
                        <p className="mt-2 text-muted-foreground">{t.landing.features.collaborate.description}</p>
                    </div>
                </div>
            </div>
        </section>
      </main>
      <footer className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-muted-foreground">
          <p>&copy; 2025 roiko. 104</p>
          <div className="flex justify-center gap-4 mt-2">
            <Button variant="link" onClick={() => setLanguage('ja')}>日本語</Button>
            <Button variant="link" onClick={() => setLanguage('en')}>English</Button>
          </div>
      </footer>
    </div>
  );
}


export default function RootPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user) {
            router.replace('/dashboard');
        }
    }, [user, loading, router]);

    if (loading) {
        return (
             <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin" />
            </div>
        );
    }
    
    if (user) {
        return null; // Should be redirected
    }

    return (
        <LanguageProvider initialLanguage="ja">
            <LandingPageContent />
        </LanguageProvider>
    )
}
