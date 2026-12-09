"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useResultadosBusca } from "@/lib/hooks/useResultadosBusca";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { irParaUrl, urlDaLista } from "@/lib/utils/filtrosUrl";
import {
    casa,
    opcaoDaTela,
    opcaoDoItem,
    opcaoVerTodas,
    tituloDoTipo,
    type GrupoOpcoes,
    type Ir,
} from "@/lib/utils/opcoesBusca";
import { TELAS_CELULAR, type Tela } from "@/lib/utils/telas";

interface BuscaRapida {
    titulo: string;
    escolher(): void;
}

/** A busca global do celular: buscas rápidas e telas antes de digitar; Telas, Despesas e Receitas depois. */
export function useBuscaTelaCheia(fechar: () => void) {
    const router = useRouter();
    const [termo, setTermo] = useState("");
    const limpo = termo.trim();
    const { resultado, carregando } = useResultadosBusca(termo);
    const anoAtual = new Date().getFullYear();

    const ir: Ir = (href) => () => {
        fechar();
        irParaUrl((destino) => router.push(destino), href);
    };

    const rapidas: BuscaRapida[] = [
        { titulo: "Vencidas", escolher: ir(urlDaLista("despesa", { atrasadas: true })) },
        { titulo: "Pendentes", escolher: ir(urlDaLista("despesa", { mes: "todos", status: "pendente" })) },
    ];

    const opcaoDaPagina = (t: Tela) => opcaoDaTela(t, ir);

    // No celular o "Ver todas" fecha o bloco do tipo, com o mesmo fundo de ícone dos lançamentos.
    const grupoDoTipo = (tipo: TipoLancamento): GrupoOpcoes => {
        const achados = (tipo === "receita" ? resultado?.receitas : resultado?.despesas) ?? { itens: [], total: 0 };
        const itens = achados.itens.map((item) => opcaoDoItem(item, { grupo: "achado", anoAtual, carregando, ir }));
        return {
            titulo: tituloDoTipo(tipo, achados.total),
            opcoes: achados.itens.length > 0 ? [...itens, { ...opcaoVerTodas(tipo, limpo, anoAtual, ir), tipo }] : [],
        };
    };

    const grupos: GrupoOpcoes[] = !limpo
        ? []
        : [
              { titulo: "Telas", opcoes: TELAS_CELULAR.filter((t) => casa(t.nome, limpo)).map(opcaoDaPagina) },
              grupoDoTipo("despesa"),
              grupoDoTipo("receita"),
          ].filter((g) => g.opcoes.length > 0);

    return {
        termo,
        mudarTermo: setTermo,
        limpar: () => setTermo(""),
        termoLimpo: limpo,
        rapidas,
        irPara: TELAS_CELULAR.map(opcaoDaPagina),
        grupos,
        nadaEncontrado: !!limpo && !carregando && resultado !== null && grupos.length === 0,
        falhou: !!limpo && !carregando && resultado === null,
    };
}
