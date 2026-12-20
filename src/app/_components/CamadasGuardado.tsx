"use client";

import type { useGuardado } from "../useGuardado";
import { ExcluirInvestimentoModal, ExcluirValorModal } from "./ExcluirGuardadoModal";
import { InvestimentoModal } from "./InvestimentoModal";
import { ConteudoPainelGuardado, FolhaGuardado, PainelGuardado } from "./PainelGuardado";

type Props = { guardado: ReturnType<typeof useGuardado>; larga: boolean };

/** O painel do Guardado e os modais que ele abre, por cima da Tela inicial. */
export function CamadasGuardado({ guardado, larga }: Props) {
    const { painel, form: f, investimentos, resumo } = guardado;
    const Casca = larga ? PainelGuardado : FolhaGuardado;

    return (
        <>
            <Casca open={painel.aberto} onOpenChange={painel.mudarAberto} onNovo={f.abrirNovo}>
                <ConteudoPainelGuardado investimentos={investimentos} resumo={resumo} painel={painel}
                    onEditar={f.abrirEdicao} onExcluir={f.pedirExclusao} />
            </Casca>
            <InvestimentoModal form={f.form} valores={f.valoresEmEdicao} larga={larga} hoje={guardado.hoje}
                onMudar={f.mudar} onFechar={f.fechar} onSalvar={() => void f.salvar()}
                onCorrigir={f.abrirCorrecao} onMudarCorrecao={f.mudarCorrecao} onSalvarCorrecao={() => void f.salvarCorrecao()}
                onCancelarCorrecao={f.cancelarCorrecao} onExcluirValor={f.pedirExclusaoValor} onExcluir={f.pedirExclusao} />
            <ExcluirValorModal larga={larga} exclusao={f.exclusaoValor} onFechar={f.fecharExclusaoValor} onExcluir={f.confirmarExclusaoValor} />
            <ExcluirInvestimentoModal larga={larga} exclusao={f.exclusao} onFechar={f.fecharExclusao} onExcluir={f.confirmarExclusao} />
        </>
    );
}
