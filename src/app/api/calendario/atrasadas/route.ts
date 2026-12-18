import { NextRequest } from "next/server";
import { lt } from "drizzle-orm";
import { despesa } from "@/db/schema/despesa";
import { receita } from "@/db/schema/receita";
import { contasDoCalendario, pendentesDe, porDataEId, totalPendente } from "@/lib/api/calendario";
import { requireUser } from "@/lib/auth/guard";
import { ok, readQuery } from "@/lib/https";
import type { AtrasadasResposta } from "@/lib/types/calendario.types";
import { calendarioAtrasadasQuerySchema } from "@/lib/validator/calendarioValidator";

/** As atrasadas mais antigas primeiro, até `limite`; o "Ver mais" da Agenda pede um limite maior. */
export async function GET(req: NextRequest) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { data: q, error } = readQuery(req, calendarioAtrasadasQuerySchema);
    if (error || !q) return error!;

    const { hoje, limite } = q;
    const onde = (tabela: typeof despesa | typeof receita) => pendentesDe(tabela, userId, lt(tabela.data, hoje));

    // Cada tabela manda até `limite`: depois de juntar e ordenar, as `limite` primeiras estão certas.
    const [despesas, receitas, totalDespesas, totalReceitas] = await Promise.all([
        contasDoCalendario(despesa, "despesa", onde(despesa), limite),
        contasDoCalendario(receita, "receita", onde(receita), limite),
        totalPendente(despesa, onde(despesa), hoje),
        totalPendente(receita, onde(receita), hoje),
    ]);

    const resposta: AtrasadasResposta = {
        contas: [...despesas, ...receitas].sort(porDataEId).slice(0, limite),
        total: totalDespesas.quantidade + totalReceitas.quantidade,
    };
    return ok(resposta);
}
