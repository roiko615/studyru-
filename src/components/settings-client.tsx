"use client"

import { useTheme } from "next-themes"
import { useLanguage, Language } from "@/hooks/use-language"
import { useAuth } from "@/hooks/use-auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "./ui/button"
import { Moon, Sun, Monitor, Palette } from "lucide-react"
import { useState, useEffect } from "react"
import { db } from "@/lib/firebase/firebase"
import { doc, setDoc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"

const themes = [
    { name: "default", label: "Default", primary: "262 84% 58%", accent: "30 95% 54%", background: "240 10% 97%" },
    { name: "stone", label: "Stone", primary: "240 5.9% 10%", accent: "240 4.8% 95.9%", background: "0 0% 100%" },
    { name: "rose", label: "Rose", primary: "346.8 77.2% 49.8%", accent: "346.8 77.2% 49.8%", background: "0 0% 100%" },
    { name: "green", label: "Green", primary: "142.1 76.2% 36.3%", accent: "142.1 76.2% 36.3%", background: "0 0% 100%" },
    { name: "blue", label: "Blue", primary: "221.2 83.2% 53.3%", accent: "221.2 83.2% 53.3%", background: "0 0% 100%" },
];


export function SettingsClient() {
  const { theme, setTheme } = useTheme()
  const { user } = useAuth()
  const { language, setLanguage, t } = useLanguage()
  const { toast } = useToast();
  const [selectedTheme, setSelectedTheme] = useState('default');
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleThemeChange = (themeName: string) => {
    const themeConfig = themes.find(t => t.name === themeName);
    if (themeConfig && document.documentElement) {
        document.documentElement.style.setProperty('--primary', themeConfig.primary);
        document.documentElement.style.setProperty('--accent', themeConfig.accent);
        if (themeName !== 'default') {
            document.documentElement.style.setProperty('--background', themeConfig.background);
        } else {
             document.documentElement.style.setProperty('--background', "240 10% 97%"); // Reset to default
        }
        setSelectedTheme(themeName);
    }
  };

  const handleLanguageChange = async (value: Language) => {
    if (!user) {
        toast({
            title: "Error",
            description: "You must be logged in to change language.",
            variant: "destructive",
        })
        return;
    }
    setLanguage(value);
    try {
      const profileRef = doc(db, "profiles", user.uid);
      await setDoc(profileRef, { language: value }, { merge: true });
       toast({
        title: t.settings.toasts.success.title,
        description: t.settings.toasts.success.language,
      });
    } catch (error) {
      console.error("Error saving language preference: ", error);
      toast({
        title: t.settings.toasts.error.title,
        description: t.settings.toasts.error.language,
        variant: "destructive",
      });
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <Card className="shadow-strong">
      <CardHeader>
        <CardTitle>{t.settings.appearance.title}</CardTitle>
        <CardDescription>
          {t.settings.appearance.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>{t.settings.theme.label}</Label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
             <Button variant={theme === 'light' ? 'default' : 'outline'} onClick={() => setTheme('light')}>
                <Sun className="mr-2" /> {t.settings.theme.light}
            </Button>
            <Button variant={theme === 'dark' ? 'default' : 'outline'} onClick={() => setTheme('dark')}>
                <Moon className="mr-2" /> {t.settings.theme.dark}
            </Button>
            <Button variant={theme === 'system' ? 'default' : 'outline'} onClick={() => setTheme('system')}>
                <Monitor className="mr-2" /> {t.settings.theme.system}
            </Button>
          </div>
        </div>

        <div className="space-y-2">
            <Label>{t.settings.color.label}</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                {themes.map((themeOption) => (
                    <Button 
                        key={themeOption.name}
                        variant={selectedTheme === themeOption.name ? 'default' : 'outline'}
                        onClick={() => handleThemeChange(themeOption.name)}
                    >
                        <Palette className="mr-2" />
                        {themeOption.label}
                    </Button>
                ))}
            </div>
        </div>

        <div className="space-y-2">
            <Label htmlFor="language">{t.settings.language.label}</Label>
            <Select value={language} onValueChange={(value) => handleLanguageChange(value as Language)}>
                <SelectTrigger id="language" className="w-full sm:max-w-xs">
                    <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ja">日本語</SelectItem>
                </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
                {t.settings.language.disclaimer}
            </p>
        </div>
      </CardContent>
    </Card>
  )
}
