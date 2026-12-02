import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import type React from "react";
import { Toaster } from "sonner";
import { AuthProvider } from "@/lib/hooks/useAuth";
import { BuscaProvider } from "@/components/busca-global/BuscaProvider";
import { LancamentoProvider } from "@/components/lancamento/LancamentoProvider";
import { LayoutContent } from "./_components/LayoutContent";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
    subsets: ["latin"],
    weight: ["500", "700", "800"],
    variable: "--font-bricolage",
});

const figtree = Figtree({
    subsets: ["latin"],
    weight: ["500", "600", "700", "800"],
    variable: "--font-figtree",
});

export const metadata: Metadata = {
    title: "Mabi Finanças",
    description: "Controle financeiro simples e eficiente",
};

export const viewport: Viewport = {
    themeColor: "#eaeef3",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="pt-BR"
            className={`${bricolage.variable} ${figtree.variable}`}
            suppressHydrationWarning
        >
            <body className="font-sans">
                <AuthProvider>
                    <LancamentoProvider>
                        <BuscaProvider>
                            <LayoutContent>{children}</LayoutContent>
                        </BuscaProvider>
                    </LancamentoProvider>
                    <Toaster richColors position="top-right" />
                </AuthProvider>
            </body>
        </html>
    );
}
