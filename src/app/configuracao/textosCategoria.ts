import type { Categoria } from "@/lib/hooks/useCategorias";
import { ROTULOS_PARTE, parteDaDespesa } from "@/lib/types/dre.types";

type Natureza = "despesa" | "receita";
export type AcaoExclusao = "excluir" | "desativar" | null;
/** `destaque` sai em negrito antes do `resto`. */
export type NotaExclusao = { destaque?: string; resto: string };

export function usoDaCategoria(emUso = 0) {
    return emUso === 0 ? "sem uso" : `${emUso} ${emUso === 1 ? "lançamento" : "lançamentos"}`;
}

export function parteDaCategoria(natureza: Natureza, categoria: Categoria) {
    return natureza === "despesa" ? ROTULOS_PARTE[parteDaDespesa(categoria.dreGrupo)].titulo : "Receita bruta";
}

export function detalheDaCategoria(natureza: Natureza, categoria: Categoria) {
    return `Categoria de ${natureza} · ${parteDaCategoria(natureza, categoria)}`;
}

/** A API recusa excluir categoria em uso: nesse caso o caminho é desativar, se ainda está ativa. */
export function decidirExclusao(natureza: Natureza, categoria: Categoria) {
    const emUso = categoria.emUso ?? 0;
    const acao: AcaoExclusao = emUso === 0 ? "excluir" : categoria.ativo ? "desativar" : null;
    const nota: NotaExclusao = emUso === 0
        ? { destaque: undefined, resto: "Nenhum lançamento usa esta categoria." }
        : {
            destaque: usoDaCategoria(emUso),
            resto: ` ${emUso === 1 ? "usa" : "usam"} esta categoria, por isso ela não pode ser excluída. Se a ideia é parar de usar, desative.`,
        };
    return { acao, detalhe: detalheDaCategoria(natureza, categoria), nota };
}
