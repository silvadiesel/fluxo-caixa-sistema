"use client";

import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import { cn } from "@/lib/utils";
import { useCalendarioPeriodo } from "../../useCalendarioPeriodo";
import { CamposDoPeriodo, GradeDoPeriodo, textoDoPeriodo } from "../CalendarioPeriodo";

type CalendarioPeriodoFolhaProps = {
    aberto: boolean;
    hoje: string;
    onOpenChange(aberto: boolean): void;
    onGerar(dataInicial: string, dataFinal: string): void;
};

export function CalendarioPeriodoFolha({ aberto, hoje, onOpenChange, onGerar }: CalendarioPeriodoFolhaProps) {
    return (
        <Folha open={aberto} onOpenChange={onOpenChange} titulo="Período personalizado">
            {/* O conteúdo desmonta ao fechar, então cada abertura começa sem datas marcadas. */}
            <ConteudoDaFolha hoje={hoje} onGerar={onGerar} onCancelar={() => onOpenChange(false)} />
        </Folha>
    );
}

function ConteudoDaFolha({ hoje, onGerar, onCancelar }: { hoje: string; onGerar(inicial: string, final: string): void; onCancelar(): void }) {
    const selecao = useCalendarioPeriodo(hoje.slice(0, 7));
    const { inicial, final, podeGerar, dias } = selecao;

    return (
        <div className="-mx-1 overflow-y-auto px-1">
            <CamposDoPeriodo selecao={selecao} />
            <GradeDoPeriodo selecao={selecao} hoje={hoje} meses={1} />
            <p role="status" className={cn("mt-3 mb-3.5 text-center text-[13px] font-semibold text-muted-foreground", dias !== null && "font-extrabold text-foreground")}>
                {textoDoPeriodo(selecao, "Toque")}
            </p>
            <div className="flex gap-2.5">
                <button type="button" className={botaoFolhaCls} onClick={onCancelar}>Cancelar</button>
                <button type="button" disabled={!podeGerar} onClick={() => inicial && final && onGerar(inicial, final)}
                    className={cn(botaoFolhaCls, "flex-[1.4] bg-primary text-primary-foreground disabled:cursor-default disabled:opacity-35")}>
                    Gerar relatório
                </button>
            </div>
        </div>
    );
}
