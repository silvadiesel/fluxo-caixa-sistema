import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type OverdueNoticeProps = {
    rotulo: string;
    children: ReactNode;
    rotuloBotao: string;
    className: string;
    iconeClassName: string;
    onVer(): void;
};

export function OverdueNotice({ rotulo, children, rotuloBotao, className, iconeClassName, onVer }: OverdueNoticeProps) {
    return (
        <aside aria-label={rotulo} className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 rounded-bloco py-2.5 pr-3 pl-5 text-[13.5px] font-bold sm:rounded-full", className)}>
            <span aria-hidden className={cn("grid size-6.5 shrink-0 place-items-center rounded-full bg-primary font-titulo text-sm font-extrabold", iconeClassName)}>!</span>
            <p className="min-w-0 flex-1">
                {children}
            </p>
            <Button type="button" size="sm" onClick={onVer} className="ml-auto cursor-pointer rounded-full px-3.5 text-[12.5px] font-extrabold">
                {rotuloBotao}
            </Button>
        </aside>
    );
}
