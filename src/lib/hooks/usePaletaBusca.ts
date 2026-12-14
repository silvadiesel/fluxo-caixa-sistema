"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { irParaUrl } from "@/lib/utils/filtrosUrl";
import { useLancamento } from "@/lib/hooks/useLancamento";
import { useResultadosBusca } from "@/lib/hooks/useResultadosBusca";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemResumo } from "@/lib/types/resumo.types";
import {
    casa,
    opcaoDaTela,
    opcaoDoItem,
    opcaoVerTodas,
    tituloDoTipo,
    type GrupoOpcoes,
    type Ir,
    type OpcaoBusca,
} from "@/lib/utils/opcoesBusca";
import { CONFIGURACOES, TELAS, type Tela } from "@/lib/utils/telas";

const PAGINAS: Tela[] = [...TELAS, CONFIGURACOES];

// Com o campo vazio, o mockup sugere só as quatro telas de trabalho e as duas ações de criar.
const PAGINAS_SEM_TERMO = PAGINAS.slice(1, 5);
const ACOES_DE_CRIAR = 2;

export function usePaletaBusca(fechar: () => void) {
    const router = useRouter();
    const { abrirNovo } = useLancamento();
    const [termo, setTermo] = useState("");
    const limpo = termo.trim();
    const { resultado, carregando } = useResultadosBusca(termo);
    const anoAtual = new Date().getFullYear();

    const ir: Ir = (href) => () => {
        fechar();
        irParaUrl((destino) => router.push(destino), href);
    };

    const itemDoGrupo = (grupo: string) => (item: ItemResumo) => opcaoDoItem(item, { grupo, anoAtual, carregando, ir });
    const opcaoDaPagina = (p: Tela) => opcaoDaTela(p, ir, "página");
    const verTodas = (tipo: TipoLancamento) => opcaoVerTodas(tipo, limpo, anoAtual, ir);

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
            { titulo: "Últimos lançamentos", opcoes: (resultado?.ultimos ?? []).map(itemDoGrupo("ultimo")) },
            { titulo: "Ir para", opcoes: PAGINAS_SEM_TERMO.map(opcaoDaPagina) },
            { titulo: "Ações", opcoes: acoes.slice(0, ACOES_DE_CRIAR) },
        ];
    } else {
        const despesas = resultado?.despesas ?? { itens: [], total: 0 };
        const receitas = resultado?.receitas ?? { itens: [], total: 0 };
        grupos = [
            { titulo: tituloDoTipo("despesa", despesas.total), opcoes: despesas.itens.map(itemDoGrupo("achado")) },
            { titulo: tituloDoTipo("receita", receitas.total), opcoes: receitas.itens.map(itemDoGrupo("achado")) },
            {
                titulo: "Ir para",
                opcoes: [
                    ...(despesas.itens.length > 0 ? [verTodas("despesa")] : []),
                    ...(receitas.itens.length > 0 ? [verTodas("receita")] : []),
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
