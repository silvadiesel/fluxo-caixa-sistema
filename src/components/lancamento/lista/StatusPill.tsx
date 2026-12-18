import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type StatusPillProps = {
    className: string;
    children: ReactNode;
};

export function StatusPill({ className, children }: StatusPillProps) {
    return <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-extrabold whitespace-nowrap", className)}>{children}</span>;
}
