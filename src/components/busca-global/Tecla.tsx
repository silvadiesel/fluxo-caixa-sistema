import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Tecla({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <kbd className={cn("rounded-[7px] bg-background px-1.75 py-1 font-sans text-[11px] font-bold text-muted-foreground", className)}>
            {children}
        </kbd>
    );
}
