import { useState, type ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import { FolhaData } from "@/components/lancamento/FolhaData";
import dayjs from "@/lib/config/dayjs.config";
import type { ConfirmSettlementModal } from "@/components/lancamento/lista/ConfirmSettlementModal";
import { cn } from "@/lib/utils";
import { rotuloQuando } from "@/lib/utils/resumoUtils";
import { useConfirmacaoBaixa } from "@/lib/hooks/lancamento/useConfirmacaoBaixa";

type ConfirmSettlementSheetProps = ComponentProps<typeof ConfirmSettlementModal>;

export function ConfirmSettlementSheet({ item, ...props }: ConfirmSettlementSheetProps) {
    return item && <SettlementSheetContent key={item.id} item={item} {...props} />;
}

function SettlementSheetContent({
    item, titulo, rotuloData, textoConfirmar, icone, iconeClassName, valor, hoje, onOpenChange, onConfirmar,
}: ConfirmSettlementSheetProps & { item: NonNullable<ConfirmSettlementSheetProps["item"]> }) {
    const { data, setData, ocupado, fechar, confirmar } =
        useConfirmacaoBaixa({ hoje, onConfirmar, onFechar: () => onOpenChange(false) });
    const [editandoData, setEditandoData] = useState(false);
    const categoriaQuando = `${item.categoria} · ${rotuloQuando(item.data, hoje)}`;
    const dataVisivel = data === hoje
        ? `Hoje, ${dayjs(data).format("DD/MM")}`
        : dayjs(data).format("DD/MM/YYYY");

    if (editandoData) {
        return <FolhaData titulo={rotuloData} value={data} onChange={setData} open onOpenChange={setEditandoData} />;
    }

    return (
        <Folha open onOpenChange={(aberto) => { if (!aberto) fechar(); }} titulo={titulo}>
            <div className="flex items-center gap-2.5 rounded-[20px] bg-background p-3.5">
                <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", iconeClassName)}>
                    {icone}
                </span>
                <div className="min-w-0 flex-1">
                    <p title={item.descricao} className="truncate text-[15px] font-bold">{item.descricao}</p>
                    <p title={categoriaQuando} className="truncate text-xs font-semibold text-muted-foreground">{categoriaQuando}</p>
                </div>
                <span className="shrink-0 font-titulo text-base font-extrabold whitespace-nowrap tabular-nums">{valor}</span>
            </div>
            <div className="flex items-center justify-between gap-2 px-1 py-3">
                <span className="text-sm font-bold text-muted-foreground">{rotuloData}</span>
                <button type="button" aria-label={`${rotuloData} ${dataVisivel}`} aria-haspopup="dialog" disabled={ocupado} onClick={() => setEditandoData(true)}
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
                    {textoConfirmar}
                </button>
            </div>
        </Folha>
    );
}
