import { useRef, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import { FolhaData } from "@/components/lancamento/FolhaData";
import dayjs from "@/lib/config/dayjs.config";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { cn } from "@/lib/utils";
import { moeda, rotuloQuando } from "@/lib/utils/resumoUtils";

type ConfirmReceiptSheetProps = {
    receita: ReceitaDadosUI;
    hoje: string;
    onFechar(): void;
    onConfirmar(data: string): Promise<boolean>;
};

function useConfirmacaoBaixa(hoje: string, onConfirmar: ConfirmReceiptSheetProps["onConfirmar"], onFechar: () => void) {
    const [data, setData] = useState(hoje);
    const [editandoData, setEditandoData] = useState(false);
    const [ocupado, setOcupado] = useState(false);
    const confirmando = useRef(false);

    function fechar() {
        if (!confirmando.current) onFechar();
    }

    async function confirmar() {
        if (confirmando.current) return;
        // Dois cliques podem chegar antes de o React desabilitar o botão.
        confirmando.current = true;
        setOcupado(true);
        try {
            if (await onConfirmar(data)) onFechar();
        } finally {
            confirmando.current = false;
            setOcupado(false);
        }
    }

    return { data, setData, editandoData, setEditandoData, ocupado, fechar, confirmar };
}

export function ConfirmReceiptSheet({ receita, hoje, onFechar, onConfirmar }: ConfirmReceiptSheetProps) {
    const { data, setData, editandoData, setEditandoData, ocupado, fechar, confirmar } =
        useConfirmacaoBaixa(hoje, onConfirmar, onFechar);
    const categoriaQuando = `${receita.categoria} · ${rotuloQuando(receita.data, hoje)}`;
    const dataVisivel = data === hoje
        ? `Hoje, ${dayjs(data).format("DD/MM")}`
        : dayjs(data).format("DD/MM/YYYY");

    if (editandoData) {
        return <FolhaData titulo="Recebida em" value={data} onChange={setData} open onOpenChange={setEditandoData} />;
    }

    return (
        <Folha open onOpenChange={(aberto) => { if (!aberto) fechar(); }} titulo="Marcar como recebida?">
            <div className="flex items-center gap-2.5 rounded-[20px] bg-background p-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-lima">
                    <ArrowUpRight aria-hidden className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                    <p title={receita.descricao} className="truncate text-[15px] font-bold">{receita.descricao}</p>
                    <p title={categoriaQuando} className="truncate text-xs font-semibold text-muted-foreground">{categoriaQuando}</p>
                </div>
                <span className="shrink-0 font-titulo text-base font-extrabold whitespace-nowrap tabular-nums">{moeda(receita.valor)}</span>
            </div>
            <div className="flex items-center justify-between gap-2 px-1 py-3">
                <span className="text-sm font-bold text-muted-foreground">Recebida em</span>
                <button type="button" aria-label={`Recebida em ${dataVisivel}`} aria-haspopup="dialog" disabled={ocupado} onClick={() => setEditandoData(true)}
                    className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-background px-3.5 text-sm font-bold whitespace-nowrap tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-50">
                    {dataVisivel}
                    <ChevronDown aria-hidden className="size-3.5" />
                </button>
            </div>
            <div className="flex gap-2.5">
                <button type="button" className={cn(botaoFolhaCls, "disabled:cursor-default disabled:opacity-50")} disabled={ocupado} onClick={fechar}>
                    Cancelar
                </button>
                <button type="button"
                    className={cn(botaoFolhaCls, "flex-[1.4] bg-primary text-primary-foreground disabled:cursor-default disabled:opacity-50")}
                    disabled={ocupado} onClick={confirmar}>
                    Sim, recebi
                </button>
            </div>
        </Folha>
    );
}
