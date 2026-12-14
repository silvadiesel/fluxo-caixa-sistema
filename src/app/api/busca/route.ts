import { NextRequest } from "next/server";
import { and, count, desc, eq, gte, lte, ne, type SQL } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/connection";
import { despesa } from "@/db/schema/despesa";
import { receita } from "@/db/schema/receita";
import { requireUser } from "@/lib/auth/guard";
import { ok, readQuery } from "@/lib/https";
import type { ResultadoBusca } from "@/lib/types/busca.types";
import type { StatusLancamento, TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemResumo } from "@/lib/types/resumo.types";
import { filtroTexto } from "@/lib/utils/busca";
import { centavos } from "@/lib/utils/resumoUtils";

const POR_GRUPO = 4;
const ULTIMOS = 3;

// `hoje` e `ano` vêm do cliente (fuso de quem usa). `hoje` corta os "últimos" lançamentos: sem ele,
// as parcelas futuras ocupariam a lista do campo vazio. `ano` limita a busca ao ano que o
// "Ver todas" abre (`mes=todos&ano=`), para a contagem do grupo bater com a lista.
const querySchema = z.object({
    q: z.string().max(200).default(""),
    hoje: z.iso.date().optional(),
    ano: z.string().regex(/^\d{4}$/),
});

type Tabela = typeof receita | typeof despesa;

async function itens(tabela: Tabela, tipo: TipoLancamento, onde: SQL | undefined, limite: number) {
    const linhas = await db
        .select({
            id: tabela.id,
            descricao: tabela.descricao,
            categoria: tabela.categoria,
            valor: tabela.valor,
            data: tabela.data,
            status: tabela.status,
        })
        .from(tabela)
        .where(onde)
        .orderBy(desc(tabela.data), desc(tabela.id))
        .limit(limite);
    return linhas.map(
        (l): ItemResumo => ({ ...l, tipo, valor: centavos(l.valor), status: l.status as StatusLancamento }),
    );
}

// Mesmo critério das listas (todos os status, descrição e observação, sem acento),
// para "Ver todas" abrir a lista com os mesmos lançamentos.
async function buscar(tabela: Tabela, tipo: TipoLancamento, userId: number, termo: string, ano: string) {
    const onde = and(
        eq(tabela.usuarioId, userId),
        gte(tabela.data, `${ano}-01-01`),
        lte(tabela.data, `${ano}-12-31`),
        filtroTexto(termo, tabela.descricao, tabela.observacoes),
    );
    const [encontrados, [contagem]] = await Promise.all([
        itens(tabela, tipo, onde, POR_GRUPO),
        // Canceladas aparecem nos itens, mas não contam, como no "Todos" da lista.
        db.select({ total: count() }).from(tabela).where(and(onde, ne(tabela.status, "cancelado"))),
    ]);
    return { itens: encontrados, total: Number(contagem?.total ?? 0) };
}

const ateHoje = (tabela: Tabela, userId: number, hoje?: string) =>
    and(eq(tabela.usuarioId, userId), hoje ? lte(tabela.data, hoje) : undefined);

const maisNovoPrimeiro = (a: ItemResumo, b: ItemResumo) => b.data.localeCompare(a.data) || b.id - a.id;

export async function GET(req: NextRequest) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { data: query, error } = readQuery(req, querySchema);
    if (error || !query) return error!;

    const termo = query.q.trim();
    const nada = { itens: [], total: 0 };

    if (!termo) {
        const [receitas, despesas] = await Promise.all([
            itens(receita, "receita", ateHoje(receita, userId, query.hoje), ULTIMOS),
            itens(despesa, "despesa", ateHoje(despesa, userId, query.hoje), ULTIMOS),
        ]);
        const resultado: ResultadoBusca = {
            despesas: nada,
            receitas: nada,
            ultimos: [...receitas, ...despesas].sort(maisNovoPrimeiro).slice(0, ULTIMOS),
        };
        return ok(resultado);
    }

    const [despesas, receitas] = await Promise.all([
        buscar(despesa, "despesa", userId, termo, query.ano),
        buscar(receita, "receita", userId, termo, query.ano),
    ]);
    const resultado: ResultadoBusca = { despesas, receitas, ultimos: [] };
    return ok(resultado);
}
