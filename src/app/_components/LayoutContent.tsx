"use client";

import type React from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { MobileMenu } from "@/components/menuMobile";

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

            {/* O botão do MobileMenu se esconde a partir de md; até a ilha substituí-lo, ele
                precisa aparecer também entre md e lg, onde a barra lateral ainda não aparece. */}
            <div className="contents lg:hidden md:[&_button]:inline-flex">
                <MobileMenu />
            </div>

            <div className="min-w-0 flex-1 overflow-auto">{children}</div>
        </div>
    );
}
