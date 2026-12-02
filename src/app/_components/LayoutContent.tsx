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
        <div className="flex h-screen bg-background">
            <div className="hidden md:block">
                <Sidebar />
            </div>

            <div className="md:hidden">
                <MobileMenu />
            </div>

            <div className="flex-1 overflow-auto">{children}</div>
        </div>
    );
}
