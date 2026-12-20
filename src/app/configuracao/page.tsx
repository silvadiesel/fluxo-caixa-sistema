"use client";

import { Suspense } from "react";
import { CampoBusca } from "@/components/busca-global/CampoBusca";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import { ConfiguracaoCelular } from "./_components/celular/ConfiguracaoCelular";
import { ExcluirCategoriaModal } from "./_components/ExcluirCategoriaModal";
import { MenuConfiguracao } from "./_components/MenuConfiguracao";
import { NovaCategoriaModal } from "./_components/NovaCategoriaModal";
import { SecaoInvestimentos } from "./_components/SecaoInvestimentos";
import { SecaoSeguranca } from "./_components/SecaoSeguranca";
import { TabelaCategorias } from "./_components/TabelaCategorias";
import { useTelaConfiguracao } from "./useTelaConfiguracao";

export default function ConfiguracaoPage() {
    return (
        <Suspense fallback={null}>
            <ProtectedRoute>
                <ConfiguracaoConteudo />
            </ProtectedRoute>
        </Suspense>
    );
}

function ConfiguracaoConteudo() {
    const tela = useTelaConfiguracao();
    const telaLarga = useTelaLarga();
    if (!telaLarga) return <ConfiguracaoCelular tela={tela} />;

    const { secao, categorias, senha, investimentos } = tela;
    return (
        <main className="space-y-3.5">
            <header className="flex flex-wrap items-center gap-3.5 px-1.5 pt-0.5">
                <div>
                    <h1 className="font-titulo text-2xl font-extrabold tracking-[-0.02em]">Configurações</h1>
                    <p className="mt-px text-[12.5px] font-semibold text-muted-foreground">Gerencie as configurações do sistema</p>
                </div>
                <div className="ml-auto flex min-w-0 items-center">
                    <CampoBusca />
                </div>
            </header>

            {/* Abaixo de 1280px a tabela não cabe ao lado do menu: o menu sobe e fica em linha. */}
            {/* 270px: "Investimentos" com a pílula "Desligado" não cabe em menos. */}
            <div className="grid items-start gap-3.5 xl:grid-cols-[270px_minmax(0,1fr)]">
                <MenuConfiguracao secao={secao} onAbrir={tela.abrirSecao} investimentosAtivo={investimentos.ativo}
                    quantidades={{ despesa: categorias.despesa.contagens?.todas, receita: categorias.receita.contagens?.todas }} />
                <div className="min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border">
                    {secao === "investimentos" ? (
                        <SecaoInvestimentos ativo={investimentos.ativo ?? false} desabilitado={investimentos.ativo === undefined}
                            quantidade={investimentos.quantidade} onMudar={investimentos.definirAtivo} />
                    ) : secao === "seguranca" ? (
                        <SecaoSeguranca valores={senha.valores} erros={senha.erros} enviando={senha.enviando}
                            onMudar={senha.mudar} onEnviar={() => void senha.enviar()} />
                    ) : (
                        <TabelaCategorias key={secao} natureza={secao} categorias={categorias[secao]} edicao={tela.edicao}
                            onEditar={tela.editar} onMudarNome={tela.mudarNomeEdicao}
                            onSalvarNome={(c) => void tela.salvarEdicao(secao, c)} onCancelarEdicao={tela.cancelarEdicao}
                            onNova={() => tela.abrirNova(secao)} onExcluir={(c) => tela.pedirExclusao(secao, c)} />
                    )}
                </div>
            </div>

            <NovaCategoriaModal form={tela.nova} onMudar={tela.mudarNova} onFechar={tela.fecharNova}
                onAdicionar={() => void tela.adicionarNova()} />
            <ExcluirCategoriaModal exclusao={tela.exclusao} onOpenChange={tela.mudarExclusaoAberta}
                onExcluir={tela.confirmarExclusao} onDesativar={tela.desativarDaExclusao} />
        </main>
    );
}
