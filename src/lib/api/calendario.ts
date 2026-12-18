import { and, asc, count, eq, sql, sum, type SQL } from "drizzle-orm";
import { db } from "@/db/connection";
import { despesa } from "@/db/schema/despesa";
import { receita } from "@/db/schema/receita";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { centavos } from "@/lib/utils/resumoUtils";

// sum() do SQLite volta como string ou null.
const numeroEmCentavos = (valor: unknown) => centavos(Number(valor ?? 0));

export type Tabela = typeof receita | typeof despesa;

export const pendentesDe = (tabela: Tabela, userId: number, ...filtros: SQL[]) =>
    and(eq(tabela.usuarioId, userId), eq(tabela.status, "pendente"), ...filtros);

export const porDataEId = (a: ContaCalendario, b: ContaCalendario) =>
    a.data.localeCompare(b.data) || a.id - b.id;

export async function contasPendentes(
    tabela: Tabela,
    tipo: TipoLancamento,
    onde: SQL | undefined,
    limite?: number,
): Promise<ContaCalendario[]> {
    const consulta = db
        .select({
            id: tabela.id,
            descricao: tabela.descricao,
            categoria: tabela.categoria,
            valor: tabela.valor,
            data: tabela.data,
            observacoes: tabela.observacoes,
        })
        .from(tabela)
        .where(onde)
        .orderBy(asc(tabela.data), asc(tabela.id))
        .$dynamic();
    const linhas = await (limite ? consulta.limit(limite) : consulta);
    return linhas.map((l) => ({
        ...l,
        tipo,
        valor: numeroEmCentavos(l.valor),
        observacoes: l.observacoes ?? "",
    }));
}

export async function totalPendente(tabela: Tabela, onde: SQL | undefined, hoje: string) {
    const [linha] = await db
        .select({
            valor: sum(tabela.valor),
            quantidade: count(),
            atrasadas: count(sql`case when ${tabela.data} < ${hoje} then 1 end`),
        })
        .from(tabela)
        .where(onde);
    return {
        valor: numeroEmCentavos(linha?.valor),
        quantidade: Number(linha?.quantidade ?? 0),
        atrasadas: Number(linha?.atrasadas ?? 0),
    };
}
