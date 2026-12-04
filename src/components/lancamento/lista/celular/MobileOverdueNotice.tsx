import type { ReactNode } from "react";

type MobileOverdueNoticeProps = {
    rotulo: string;
    children: ReactNode;
    onVer(): void;
};

export function MobileOverdueNotice({ rotulo, children, onVer }: MobileOverdueNoticeProps) {
    return (
        <aside aria-label={rotulo} className="flex items-center gap-2.5 rounded-3xl bg-pendente px-3 py-2 text-xs font-bold">
            <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-primary font-titulo text-pendente">!</span>
            <p className="min-w-0 flex-1">{children}</p>
            <button type="button" onClick={onVer}
                className="min-h-11 min-w-11 cursor-pointer rounded-full bg-primary px-3 font-extrabold text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Ver
            </button>
        </aside>
    );
}
