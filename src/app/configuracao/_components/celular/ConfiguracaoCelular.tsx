"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, Lock, PiggyBank, Search } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { botaoFolhaCls } from "@/components/lancamento/Folha";
import { useBusca } from "@/lib/hooks/useBusca";
import { cn } from "@/lib/utils";
import { iniciais } from "@/lib/utils/resumoUtils";
import type { Secao } from "../../useConfiguracao";
import type { TelaConfiguracao } from "../../useTelaConfiguracao";
import { interruptorGuardadoCls, NOME_INTERRUPTOR } from "../SecaoInvestimentos";
import { CategoriasCelular } from "./CategoriasCelular";
import { FolhaEditarCategoria, FolhaNovaCategoria } from "./FolhaCategoria";
import { FolhaExcluirCategoria } from "./FolhaExcluirCategoria";
import { FolhaSair } from "./FolhaSair";
import { SegurancaCelular } from "./SegurancaCelular";

const SECOES: { valor: Exclude<Secao, "investimentos">; nome: string; Icone: LucideIcon; fundo: string }[] = [
    { valor: "despesa", nome: "Categorias de despesa", Icone: ArrowDownRight, fundo: "bg-coral" },
    { valor: "receita", nome: "Categorias de receita", Icone: ArrowUpRight, fundo: "bg-lima" },
    { valor: "seguranca", nome: "Segurança", Icone: Lock, fundo: "bg-divisoria" },
];

const foco = "outline-none focus-visible:ring-2 focus-visible:ring-ring";
const redondo = cn("grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-card ring-1 ring-border", foco);
const cartao = "rounded-3xl bg-card ring-1 ring-border";

export function ConfiguracaoCelular({ tela }: { tela: TelaConfiguracao }) {
    const { abrir: abrirBusca } = useBusca();
    const aberta = SECOES.find((s) => s.valor === tela.secaoCelular);
    const natureza = aberta && aberta.valor !== "seguranca" ? aberta.valor : null;
    const { categorias, pessoa, investimentos } = tela;
    const quantidades: Partial<Record<Secao, number>> = {
        despesa: categorias.despesa.contagens?.todas,
        receita: categorias.receita.contagens?.todas,
    };

    return (
        <main className="mx-auto max-w-160">
            {aberta ? (
                <>
                    <header className="mb-4 flex items-center gap-2.5">
                        <button type="button" aria-label="Voltar" className={redondo} onClick={tela.voltarSecao}>
                            <ChevronLeft aria-hidden className="size-5.5" />
                        </button>
                        <h1 className="min-w-0 flex-1 truncate font-titulo text-[22px] leading-[1.1] font-extrabold tracking-[-0.03em]">
                            {aberta.nome}
                        </h1>
                    </header>
                    {natureza ? (
                        <CategoriasCelular key={natureza} natureza={natureza} categorias={categorias[natureza]}
                            onEditar={(c) => tela.abrirFolhaEdicao(natureza, c)} onNova={() => tela.abrirNova(natureza)} />
                    ) : (
                        <SegurancaCelular valores={tela.senha.valores} erros={tela.senha.erros} enviando={tela.senha.enviando}
                            onMudar={tela.senha.mudar} onEnviar={() => void tela.senha.enviar()} />
                    )}
                </>
            ) : (
                <>
                    <header className="mb-4 flex items-center gap-2.5">
                        <Link href="/" aria-label="Voltar para a tela inicial" className={redondo}>
                            <ChevronLeft aria-hidden className="size-5.5" />
                        </Link>
                        <h1 className="min-w-0 flex-1 font-titulo text-[26px] leading-[1.1] font-extrabold tracking-[-0.03em]">Configurações</h1>
                        <button type="button" aria-label="Buscar em tudo" className={redondo} onClick={abrirBusca}>
                            <Search aria-hidden className="size-4.5" />
                        </button>
                    </header>

                    <div className={cn(cartao, "mb-3 flex items-center gap-3 p-4")}>
                        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-base font-extrabold text-primary-foreground">
                            {iniciais(pessoa.nome)}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p title={pessoa.nome} className="truncate font-titulo text-[17px] font-extrabold">{pessoa.nome}</p>
                            <p title={pessoa.email} className="truncate text-[12.5px] font-semibold text-muted-foreground">{pessoa.email}</p>
                        </div>
                    </div>

                    <ul aria-label="Seções das configurações" className={cn(cartao, "mb-3 px-4 py-1")}>
                        {SECOES.map(({ valor, nome, Icone, fundo }) => (
                            <li key={valor} className="border-t border-[#e3e8ee] first:border-t-0">
                                <button type="button" onClick={() => tela.abrirSecao(valor)}
                                    className={cn("flex min-h-14 w-full cursor-pointer items-center gap-2.5 py-2.75 text-left", foco)}>
                                    <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-xl text-primary", fundo)}>
                                        <Icone className="size-4.5" />
                                    </span>
                                    <span className="min-w-0 flex-1 truncate text-[14.5px] font-bold">{nome}</span>
                                    {quantidades[valor] !== undefined && (
                                        <span className="text-[13.5px] font-extrabold text-muted-foreground tabular-nums">{quantidades[valor]}</span>
                                    )}
                                    <ChevronRight aria-hidden className="size-4.5 shrink-0 text-[#8a94a6]" />
                                </button>
                            </li>
                        ))}
                    </ul>

                    <p className="px-1.5 pb-2 text-[11px] font-extrabold tracking-[0.07em] text-[#55607a] uppercase">Recursos</p>
                    <div className={cn(cartao, "mb-3 flex min-h-14 items-center gap-2.5 px-4 py-2.75")}>
                        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-guardado text-primary">
                            <PiggyBank className="size-4.5" />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span id="investimentos-nome" className="block text-[14.5px] font-bold">Investimentos</span>
                            <span className="block text-[12px] font-semibold text-muted-foreground">{NOME_INTERRUPTOR}</span>
                        </span>
                        <Switch checked={investimentos.ativo ?? false} disabled={investimentos.ativo === undefined}
                            onCheckedChange={investimentos.definirAtivo} aria-labelledby="investimentos-nome" className={interruptorGuardadoCls} />
                    </div>

                    <button type="button" onClick={() => tela.setSairAberto(true)}
                        className={cn(botaoFolhaCls, "block w-full text-[#c8401f]")}>
                        Sair da conta
                    </button>
                </>
            )}

            <FolhaNovaCategoria form={tela.nova} onMudar={tela.mudarNova} onFechar={tela.fecharNova}
                onAdicionar={() => void tela.adicionarNova()} />
            <FolhaEditarCategoria form={tela.folhaEdicao} onMudar={tela.mudarFolhaEdicao} onFechar={tela.fecharFolhaEdicao}
                onSalvar={() => void tela.salvarFolhaEdicao()} onExcluir={tela.excluirDaFolhaEdicao} />
            <FolhaExcluirCategoria exclusao={tela.exclusao} onOpenChange={tela.mudarExclusaoAberta}
                onExcluir={tela.confirmarExclusao} onDesativar={tela.desativarDaExclusao} />
            <FolhaSair open={tela.sairAberto} onOpenChange={tela.setSairAberto} pessoa={pessoa} onSair={tela.sair} />
        </main>
    );
}
