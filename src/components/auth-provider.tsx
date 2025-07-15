
"use client"
import { useAuth, AuthContext } from "@/hooks/use-auth";
import { ReactNode } from "react";

export function AuthProvider({ children }: { children: ReactNode }) {
    const auth = useAuth();
    return (
        <AuthContext.Provider value={auth}>
            {children}
        </AuthContext.Provider>
    )
}
