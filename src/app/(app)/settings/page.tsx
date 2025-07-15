"use client"
import { SettingsClient } from "@/components/settings-client";
import { useLanguage } from "@/hooks/use-language";

export default function SettingsPage() {
    const { t } = useLanguage()
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">{t.sidebar.settings}</h1>
            <p className="text-muted-foreground">{t.settings.description}</p>
            <SettingsClient />
        </div>
    )
}
