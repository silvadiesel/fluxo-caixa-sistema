"use client";

import type React from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/navegacao/sidebar";
import { IlhaNavegacao } from "@/components/navegacao/IlhaNavegacao";

export function LayoutContent({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isLoginPage = pathname === "/login";

    if (isLoginPage) {
        return <>{children}</>;
    }

    return (
        <div className="flex h-screen gap-3.5 bg-pontilhado p-3.5">
            <div className="hidden lg:block">
                <Sidebar />
            </div>

            <div className="min-w-0 flex-1 overflow-auto pb-30 lg:pb-0">{children}</div>

            <IlhaNavegacao />
        </div>
    );
}
