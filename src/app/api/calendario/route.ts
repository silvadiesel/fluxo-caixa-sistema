import { NextRequest } from "next/server";
import { and, asc, count, eq, gte, lt, lte, sql, sum, type SQL } from "drizzle-orm";
import dayjs from "@/lib/config/dayjs.config";
import { db } from "@/db/connection";
import { despesa } from "@/db/schema/despesa";
import { receita } from "@/db/schema/receita";
import { requireUser } from "@/lib/auth/guard";
import { ok, readQuery } from "@/lib/https";
import type { CalendarioResposta, ContaCalendario } from "@/lib/types/calendario.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { TotalQtd } from "@/lib/types/lancamentoLista.types";
import { centavos } from "@/lib/utils/resumoUtils";
import { calendarioQuerySchema } from "@/lib/validator/calendarioValidator";

// sum() do SQLite volta como string ou null.
const numeroEmCentavos = (valor: unknown) => centavos(Number(valor ?? 0));

type Tabela = typeof receita | typeof despesa;

const pendentesDe = (tabela: Tabela, userId: number, ...filtros: SQL[]) =>
    and(eq(tabela.usuarioId, userId), eq(tabela.status, "pendente"), ...filtros);

async function contas(tabela: Tabela, tipo: TipoLancamento, onde: SQL | undefined): Promise<ContaCalendario[]> {
    const linhas = await db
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
        .orderBy(asc(tabela.data), asc(tabela.id));
    return linhas.map((l) => ({
        ...l,
        tipo,
        valor: numeroEmCentavos(l.valor),
        observacoes: l.observacoes ?? "",
    }));
}

async function total(tabela: Tabela, onde: SQL | undefined, hoje: string) {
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

const totalQtd = ({ valor, quantidade }: TotalQtd): TotalQtd => ({ valor, quantidade });

const porDataEId = (a: ContaCalendario, b: ContaCalendario) =>
    a.data.localeCompare(b.data) || a.id - b.id;

export async function GET(req: NextRequest) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { data: q, error } = readQuery(req, calendarioQuerySchema);
    if (error || !q) return error!;

    const { inicio, fim, hoje } = q;
    const daquiA7Dias = dayjs(hoje).add(7, "day").format("YYYY-MM-DD");
    const mes = hoje.slice(0, 7);
    // "YYYY-MM-31" serve de limite superior para qualquer mês: a comparação é de texto.
    const doMes = (tabela: Tabela) => [gte(tabela.data, `${mes}-01`), lte(tabela.data, `${mes}-31`)];
    const noIntervalo = (tabela: Tabela) => [gte(tabela.data, inicio), lte(tabela.data, fim)];

    const [
        despesasDoIntervalo,
        receitasDoIntervalo,
        despesasAtrasadas,
        receitasAtrasadas,
        vencidas,
        proximas7Dias,
        despesasDoMes,
        aReceberNoMes,
    ] = await Promise.all([
        contas(despesa, "despesa", pendentesDe(despesa, userId, ...noIntervalo(despesa))),
        contas(receita, "receita", pendentesDe(receita, userId, ...noIntervalo(receita))),
        contas(despesa, "despesa", pendentesDe(despesa, userId, lt(despesa.data, hoje))),
        contas(receita, "receita", pendentesDe(receita, userId, lt(receita.data, hoje))),
        total(despesa, pendentesDe(despesa, userId, lt(despesa.data, hoje)), hoje),
        total(despesa, pendentesDe(despesa, userId, gte(despesa.data, hoje), lte(despesa.data, daquiA7Dias)), hoje),
        total(despesa, pendentesDe(despesa, userId, ...doMes(despesa)), hoje),
        total(receita, pendentesDe(receita, userId, ...doMes(receita)), hoje),
    ]);

    const resposta: CalendarioResposta = {
        contas: [...despesasDoIntervalo, ...receitasDoIntervalo].sort(porDataEId),
        atrasadas: [...despesasAtrasadas, ...receitasAtrasadas].sort(porDataEId),
        totais: {
            vencidas: totalQtd(vencidas),
            proximas7Dias: totalQtd(proximas7Dias),
            despesasDoMes: totalQtd(despesasDoMes),
            aReceberNoMes: aReceberNoMes,
        },
    };

    return ok(resposta);
}
