import { useId, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { CampoData } from "@/components/lancamento/CampoData";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { moeda, rotuloQuando } from "@/lib/utils/resumoUtils";

type ConfirmarRecebimentoProps = {
    receita: ReceitaDadosUI | null;
    hoje: string;
    onOpenChange(aberto: boolean): void;
    onConfirmar(data: string): Promise<boolean>;
};

export function ConfirmarRecebimento({ receita, ...props }: ConfirmarRecebimentoProps) {
    return receita && <ModalRecebimento key={receita.id} receita={receita} {...props} />;
}

function ModalRecebimento({ receita, hoje, onOpenChange, onConfirmar }:
    ConfirmarRecebimentoProps & { receita: ReceitaDadosUI }) {
    const [data, setData] = useState(hoje);
    const dataId = useId();
    const [ocupado, setOcupado] = useState(false);
    const confirmando = useRef(false);
    const categoriaQuando = `${receita.categoria} · ${rotuloQuando(receita.data, hoje)}`;

    async function confirmar() {
        if (confirmando.current) return;
        // A ref barra o segundo clique antes de o estado desligar o botão.
        confirmando.current = true;
        setOcupado(true);
        try {
            if (await onConfirmar(data)) onOpenChange(false);
        } finally {
            confirmando.current = false;
            setOcupado(false);
        }
    }

    return (
        <ConfirmModal
            open
            onOpenChange={onOpenChange}
            titulo="Marcar como recebida?"
            subtitulo="Confira a data do recebimento."
            textoConfirmar="Sim, recebi"
            onConfirmar={confirmar}
            variante="escuro"
            ocupado={ocupado}
        >
            <div className="flex items-center gap-3 rounded-[20px] bg-background p-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-lima">
                    <ArrowUpRight aria-hidden className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                    <p title={receita.descricao} className="truncate text-[15.5px] font-bold">{receita.descricao}</p>
                    <p title={categoriaQuando} className="truncate text-[12.5px] font-semibold text-muted-foreground">
                        {categoriaQuando}
                    </p>
                </div>
                <span className="shrink-0 font-titulo text-[17px] font-extrabold whitespace-nowrap tabular-nums">
                    + {moeda(receita.valor)}
                </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 px-1 pt-1 pb-4">
                <label htmlFor={dataId} className="text-[13.5px] font-bold text-muted-foreground">Recebida em</label>
                <CampoData id={dataId} rotulo="Recebida em" value={data} onChange={setData}
                    className="w-auto rounded-full px-3.5 py-2" />
            </div>
        </ConfirmModal>
    );
}
