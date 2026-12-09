import { NextRequest } from "next/server";
import { db } from "@/db/connection";
import { categorias } from "@/db/schema/categorias";
import { and, eq, getTableColumns, sql, SQL } from "drizzle-orm";
import { badRequest, ok, readJson, readQuery } from "@/lib/https";
import { requireUser } from "@/lib/auth/guard";
import {
  createCategoriaSchema,
  listCategoriasQuerySchema,
} from "@/lib/validator/categoriaValidator";
import { mesmoNomeDeCategoria, normalizeCategoriaNome } from "@/lib/utils/normalizeCategoria";

export async function GET(req: NextRequest) {
  const { userId, error: authError } = await requireUser();
  if (authError) return authError;

  const { data: q, error } = readQuery(req, listCategoriasQuerySchema);
  if (error || !q) return error!;

  // O usuarioId vem sempre da sessão; o que o cliente enviar é ignorado.
  const where: SQL[] = [eq(categorias.usuarioId, userId)];

  if (q.natureza) {
    where.push(eq(categorias.natureza, q.natureza));
  }

  if (!q.incluirInativas) {
    where.push(eq(categorias.ativo, true));
  }

  const predicate = and(...where);

  if (q.incluirUso) {
    // categoria guarda o nome (não o id) nos lançamentos; a tabela depende da natureza.
    // Colunas escritas à mão: o drizzle tira o prefixo da tabela em select de tabela única,
    // e o nome ficaria ambíguo dentro da subconsulta.
    const emUso = sql<number>`case when "categorias"."natureza" = 'despesa'
      then (select count(*) from "despesa" d where d."usuario_id" = "categorias"."usuario_id" and d."categoria" = "categorias"."nome")
      else (select count(*) from "receita" r where r."usuario_id" = "categorias"."usuario_id" and r."categoria" = "categorias"."nome")
    end`.mapWith(Number);

    const rows = await db
      .select({ ...getTableColumns(categorias), emUso })
      .from(categorias)
      .where(predicate)
      .orderBy(categorias.nome);

    return ok(rows);
  }

  const rows = await db
    .select()
    .from(categorias)
    .where(predicate)
    .orderBy(categorias.nome);

  return ok(rows);
}

export async function POST(req: NextRequest) {
  const { userId, error: authError } = await requireUser();
  if (authError) return authError;

  const { data, error } = await readJson(req, createCategoriaSchema);
  if (error || !data) return error!;

  // Normalizar o nome
  const nomeNormalizado = normalizeCategoriaNome(data.nome);

  if (!nomeNormalizado) {
    return badRequest("Nome da categoria não pode estar vazio");
  }

  try {
    // Mesmo nome e natureza, sem diferenciar maiúsculas, já é a mesma categoria
    const mesmaNatureza = await db
      .select({ nome: categorias.nome })
      .from(categorias)
      .where(and(eq(categorias.usuarioId, userId), eq(categorias.natureza, data.natureza)));

    if (mesmaNatureza.some((c) => mesmoNomeDeCategoria(c.nome, nomeNormalizado))) {
      return badRequest("Categoria já existe");
    }

    const [row] = await db
      .insert(categorias)
      .values({
        usuarioId: userId,
        natureza: data.natureza,
        nome: nomeNormalizado,
        ativo: true,
        dreGrupo:
          data.natureza === "receita"
            ? "RECEITA_BRUTA"
            : (data.dreGrupo ?? "DESPESA_OPERACIONAL"),
      })
      .returning();

    return ok(row, { status: 201 });
  } catch (err) {
    console.error("Erro ao criar categoria:", err);
    // Verificar se é erro de constraint única
    if (err instanceof Error && err.message.includes("UNIQUE")) {
      return badRequest("Categoria já existe");
    }
    return badRequest("Erro ao criar categoria");
  }
}
