import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ConfirmModal } from "@/components/ConfirmModal";
import { CampoData } from "@/components/lancamento/CampoData";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { rotuloQuando } from "@/lib/utils/resumoUtils";
import { useConfirmacaoBaixa } from "@/lib/hooks/lancamento/useConfirmacaoBaixa";

type ConfirmSettlementModalProps = {
    item: ItemLista | null;
    titulo: string;
    subtitulo: string;
    rotuloData: string;
    textoConfirmar: string;
    icone: ReactNode;
    iconeClassName: string;
    valor: string;
    hoje: string;
    onOpenChange(aberto: boolean): void;
    onConfirmar(data: string): Promise<boolean>;
};

export function ConfirmSettlementModal({ item, ...props }: ConfirmSettlementModalProps) {
    return item && <SettlementContent key={item.id} item={item} {...props} />;
}

function SettlementContent({
    item, titulo, subtitulo, rotuloData, textoConfirmar, icone, iconeClassName, valor, hoje, onOpenChange, onConfirmar,
}: ConfirmSettlementModalProps & { item: ItemLista }) {
    const { data, setData, ocupado, confirmar } =
        useConfirmacaoBaixa({ hoje, onConfirmar, onFechar: () => onOpenChange(false) });
    const dataId = useId();
    const categoriaQuando = `${item.categoria} · ${rotuloQuando(item.data, hoje)}`;

    return (
        <ConfirmModal
            open
            onOpenChange={onOpenChange}
            titulo={titulo}
            subtitulo={subtitulo}
            textoConfirmar={textoConfirmar}
            onConfirmar={confirmar}
            variante="escuro"
            ocupado={ocupado}
        >
            <div className="flex items-center gap-3 rounded-[20px] bg-background p-3.5">
                <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", iconeClassName)}>
                    {icone}
                </span>
                <div className="min-w-0 flex-1">
                    <p title={item.descricao} className="truncate text-[15.5px] font-bold">{item.descricao}</p>
                    <p title={categoriaQuando} className="truncate text-[12.5px] font-semibold text-muted-foreground">
                        {categoriaQuando}
                    </p>
                </div>
                <span className="shrink-0 font-titulo text-[17px] font-extrabold whitespace-nowrap tabular-nums">
                    {valor}
                </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 px-1 pt-1 pb-4">
                <label htmlFor={dataId} className="text-[13.5px] font-bold text-muted-foreground">{rotuloData}</label>
                <CampoData id={dataId} rotulo={rotuloData} value={data} onChange={setData}
                    className="w-auto rounded-full px-3.5 py-2" />
            </div>
        </ConfirmModal>
    );
}
