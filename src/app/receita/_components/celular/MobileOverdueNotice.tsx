import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { contagemAtrasadas } from "@/lib/utils/listaLancamentos";

type MobileOverdueNoticeProps = {
    atrasadas: ResumoLancamentos["atrasadas"];
    onVer(): void;
};

export function MobileOverdueNotice({ atrasadas, onVer }: MobileOverdueNoticeProps) {
    if (!atrasadas.quantidade) return null;

    return (
        <aside aria-label="Receitas atrasadas" className="flex items-center gap-2.5 rounded-3xl bg-pendente px-3 py-2 text-xs font-bold">
            <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-primary font-titulo text-pendente">!</span>
            <p className="min-w-0 flex-1">{contagemAtrasadas(atrasadas.quantidade, ["receita", "receitas"], ["atrasada", "atrasadas"])}</p>
            <button type="button" onClick={onVer}
                className="min-h-11 min-w-11 cursor-pointer rounded-full bg-primary px-3 font-extrabold text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Ver
            </button>
        </aside>
    );
}
