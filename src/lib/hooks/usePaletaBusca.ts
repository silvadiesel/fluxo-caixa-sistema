"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLancamento } from "@/lib/hooks/useLancamento";
import { useResultadosBusca } from "@/lib/hooks/useResultadosBusca";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemResumo } from "@/lib/types/resumo.types";
import { destinoDoItem, urlDaLista } from "@/lib/utils/filtrosUrl";
import { semAcento, textosDoTipo } from "@/lib/utils/lancamento";
import { mesCurto, moeda } from "@/lib/utils/resumoUtils";
import { CONFIGURACOES, TELAS, type IconeTela, type Tela } from "@/lib/utils/telas";

export type IconeOpcao = IconeTela | "novo";

export interface OpcaoBusca {
    /** Identifica a opção para o cmdk; único na paleta inteira. */
    valor: string;
    titulo: string;
    detalhe?: string;
    dinheiro?: string;
    icone: IconeOpcao;
    /** Fundo do ícone dos lançamentos (lima na receita, coral na despesa). */
    tipo?: TipoLancamento;
    destacar: boolean;
    escolher(): void;
}

export interface GrupoOpcoes {
    titulo: string;
    opcoes: OpcaoBusca[];
}

const PAGINAS: Tela[] = [...TELAS, CONFIGURACOES];

// Com o campo vazio, o mockup sugere só as quatro telas de trabalho e as duas ações de criar.
const PAGINAS_SEM_TERMO = PAGINAS.slice(1, 5);
const ACOES_DE_CRIAR = 2;

const casa = (texto: string, termo: string) => semAcento(texto).includes(semAcento(termo));

function dataCurta(data: string, anoAtual: number) {
    const [ano, , dia] = data.split("-");
    const base = `${dia} ${mesCurto(data)}`;
    return Number(ano) === anoAtual ? base : `${base} ${ano}`;
}

function rotuloStatus(item: ItemResumo) {
    if (item.status === "pago") return textosDoTipo(item.tipo).pago.toLowerCase();
    return item.status;
}

export function usePaletaBusca(fechar: () => void) {
    const router = useRouter();
    const { abrirNovo } = useLancamento();
    const [termo, setTermo] = useState("");
    const limpo = termo.trim();
    const { resultado, carregando } = useResultadosBusca(termo);
    const anoAtual = new Date().getFullYear();

    const ir = (href: string) => () => {
        fechar();
        router.push(href);
    };

    const opcaoDoItem = (item: ItemResumo, grupo: string): OpcaoBusca => ({
        valor: `${grupo}-${item.tipo}-${item.id}`,
        titulo: item.descricao,
        detalhe: `${dataCurta(item.data, anoAtual)} · ${item.categoria} · ${rotuloStatus(item)}`,
        dinheiro: `${item.tipo === "receita" ? "+" : "−"} ${moeda(item.valor)}`,
        icone: item.tipo,
        tipo: item.tipo,
        destacar: true,
        // Enquanto o pedido do termo novo não volta, os itens na tela são do termo anterior.
        escolher: carregando ? () => {} : ir(destinoDoItem(item)),
    });

    const opcaoDaPagina = (p: Tela): OpcaoBusca => ({
        valor: `pagina-${p.href}`,
        titulo: p.nome,
        detalhe: "página",
        icone: p.icone,
        destacar: true,
        escolher: ir(p.href),
    });

    const verTodas = (tipo: TipoLancamento): OpcaoBusca => ({
        valor: `todas-${tipo}`,
        titulo: `Ver todas as ${tipo === "receita" ? "receitas" : "despesas"} com “${limpo}”`,
        detalhe: `abre ${tipo === "receita" ? "Receitas" : "Despesas"} já filtrada`,
        icone: tipo,
        destacar: false,
        escolher: ir(urlDaLista(tipo, { mes: "todos", ano: String(anoAtual), texto: limpo })),
    });

    const novo = (tipo: TipoLancamento) => () => {
        fechar();
        abrirNovo(tipo);
    };
    const acoes: OpcaoBusca[] = [
        { valor: "acao-nova-receita", titulo: "Nova receita", icone: "novo", destacar: true, escolher: novo("receita") },
        { valor: "acao-nova-despesa", titulo: "Nova despesa", icone: "novo", destacar: true, escolher: novo("despesa") },
        {
            valor: "acao-relatorio",
            titulo: "Gerar relatório em PDF",
            icone: "novo",
            destacar: true,
            escolher: ir("/relatorio"),
        },
    ];

    let grupos: GrupoOpcoes[];
    if (!limpo) {
        grupos = [
            { titulo: "Últimos lançamentos", opcoes: (resultado?.ultimos ?? []).map((i) => opcaoDoItem(i, "ultimo")) },
            { titulo: "Ir para", opcoes: PAGINAS_SEM_TERMO.map(opcaoDaPagina) },
            { titulo: "Ações", opcoes: acoes.slice(0, ACOES_DE_CRIAR) },
        ];
    } else {
        const despesas = resultado?.despesas ?? { itens: [], total: 0 };
        const receitas = resultado?.receitas ?? { itens: [], total: 0 };
        grupos = [
            { titulo: `Despesas · ${despesas.total}`, opcoes: despesas.itens.map((i) => opcaoDoItem(i, "achado")) },
            { titulo: `Receitas · ${receitas.total}`, opcoes: receitas.itens.map((i) => opcaoDoItem(i, "achado")) },
            {
                titulo: "Ir para",
                opcoes: [
                    ...(despesas.total > 0 ? [verTodas("despesa")] : []),
                    ...(receitas.total > 0 ? [verTodas("receita")] : []),
                    ...PAGINAS.filter((p) => casa(p.nome, limpo)).map(opcaoDaPagina),
                ],
            },
            { titulo: "Ações", opcoes: acoes.filter((a) => casa(a.titulo, limpo)) },
        ];
    }
    grupos = grupos.filter((g) => g.opcoes.length > 0);

    // A seleção volta para a primeira opção sempre que a lista muda (novo termo ou resposta do
    // servidor); sem isso o cmdk manteria selecionada uma opção que saiu ou foi para o fim.
    const [selecao, setSelecao] = useState({ lista: "", valor: "" });
    const valores = grupos.flatMap((g) => g.opcoes.map((o) => o.valor));
    const lista = valores.join("|");
    const selecionado = selecao.lista === lista && valores.includes(selecao.valor) ? selecao.valor : (valores[0] ?? "");

    return {
        termo,
        mudarTermo: setTermo,
        termoLimpo: limpo,
        grupos,
        selecionado,
        selecionar: (valor: string) => setSelecao({ lista, valor }),
        nadaEncontrado: !!limpo && !carregando && resultado !== null && grupos.length === 0,
        falhou: !carregando && resultado === null,
    };
}
