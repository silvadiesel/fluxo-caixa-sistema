import { NextRequest } from "next/server";
import { gte, lt, lte } from "drizzle-orm";
import dayjs from "@/lib/config/dayjs.config";
import { despesa } from "@/db/schema/despesa";
import { receita } from "@/db/schema/receita";
import { contasDoCalendario, pendentesDe, pendentesOuPagasDe, porDataEId, totalPendente, type Tabela } from "@/lib/api/calendario";
import { requireUser } from "@/lib/auth/guard";
import { ok, readQuery } from "@/lib/https";
import type { CalendarioResposta } from "@/lib/types/calendario.types";
import type { TotalQtd } from "@/lib/types/lancamentoLista.types";
import { centavos } from "@/lib/utils/resumoUtils";
import { calendarioQuerySchema } from "@/lib/validator/calendarioValidator";

const totalQtd = ({ valor, quantidade }: TotalQtd): TotalQtd => ({ valor, quantidade });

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
        receitasAtrasadas,
        vencidas,
        proximas7Dias,
        despesasDoMes,
        aReceberNoMes,
    ] = await Promise.all([
        contasDoCalendario(despesa, "despesa", pendentesOuPagasDe(despesa, userId, ...noIntervalo(despesa))),
        contasDoCalendario(receita, "receita", pendentesOuPagasDe(receita, userId, ...noIntervalo(receita))),
        totalPendente(receita, pendentesDe(receita, userId, lt(receita.data, hoje)), hoje),
        totalPendente(despesa, pendentesDe(despesa, userId, lt(despesa.data, hoje)), hoje),
        totalPendente(despesa, pendentesDe(despesa, userId, gte(despesa.data, hoje), lte(despesa.data, daquiA7Dias)), hoje),
        totalPendente(despesa, pendentesDe(despesa, userId, ...doMes(despesa)), hoje),
        totalPendente(receita, pendentesDe(receita, userId, ...doMes(receita)), hoje),
    ]);

    const resposta: CalendarioResposta = {
        contas: [...despesasDoIntervalo, ...receitasDoIntervalo].sort(porDataEId),
        // Só a soma: a lista das atrasadas vem de /api/calendario/atrasadas quando a folha abre.
        atrasadas: {
            valor: centavos(vencidas.valor + receitasAtrasadas.valor),
            quantidade: vencidas.quantidade + receitasAtrasadas.quantidade,
        },
        totais: {
            vencidas: totalQtd(vencidas),
            proximas7Dias: totalQtd(proximas7Dias),
            despesasDoMes: totalQtd(despesasDoMes),
            aReceberNoMes: aReceberNoMes,
        },
    };

    return ok(resposta);
}
