import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type EntryBadgeProps = {
    className?: string;
    tituloCompleto?: string;
    children: ReactNode;
};

export function EntryBadge({ className, tituloCompleto, children }: EntryBadgeProps) {
    return (
        <span title={tituloCompleto} className={cn("max-w-full truncate rounded-full bg-background px-2 py-0.5 text-[11px] font-extrabold text-muted-foreground", className)}>
            {children}
        </span>
    );
}
