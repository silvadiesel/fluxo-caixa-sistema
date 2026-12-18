import { NextRequest } from "next/server";
import { db } from "@/db/connection";
import { categorias } from "@/db/schema/categorias";
import { and, eq } from "drizzle-orm";
import { despesa } from "@/db/schema/despesa";
import { receita } from "@/db/schema/receita";
import { badRequest, notFound, ok, parseId, readJson } from "@/lib/https";
import { requireUser } from "@/lib/auth/guard";
import { updateCategoriaSchema } from "@/lib/validator/categoriaValidator";
import type { ParteDespesa } from "@/lib/types/dre.types";
import { mesmoNomeDeCategoria, normalizeCategoriaNome } from "@/lib/utils/normalizeCategoria";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { id: idParam } = await params;
    const id = parseId(idParam);
    if (!id) return badRequest("ID inválido");

    const { data, error } = await readJson(req, updateCategoriaSchema);
    if (error || !data) return error!;

    // Verificar se a categoria existe
    const [existing] = await db
      .select()
      .from(categorias)
      .where(and(eq(categorias.id, id), eq(categorias.usuarioId, userId)))
      .limit(1);

    if (!existing) {
      return notFound();
    }

    if (data.dreGrupo !== undefined && existing.natureza === "receita") {
      return badRequest("Categoria de receita entra sempre em Receita bruta");
    }

    const updateData: {
      nome?: string;
      ativo?: boolean;
      dreGrupo?: ParteDespesa;
    } = {};

    if (data.nome !== undefined) {
      const nomeNormalizado = normalizeCategoriaNome(data.nome);
      if (!nomeNormalizado) {
        return badRequest("Nome da categoria não pode estar vazio");
      }

      // Verificar se já existe outra categoria com mesmo nome e natureza
      const mesmaNatureza = await db
        .select({ id: categorias.id, nome: categorias.nome })
        .from(categorias)
        .where(and(eq(categorias.usuarioId, existing.usuarioId), eq(categorias.natureza, existing.natureza)));

      const duplicate = mesmaNatureza.find((cat) => cat.id !== id && mesmoNomeDeCategoria(cat.nome, nomeNormalizado));

      if (duplicate) {
        return badRequest("Categoria já existe");
      }

      updateData.nome = nomeNormalizado;
    }

    if (data.ativo !== undefined) {
      updateData.ativo = data.ativo;
    }

    if (data.dreGrupo !== undefined) {
      updateData.dreGrupo = data.dreGrupo;
    }

    if (Object.keys(updateData).length === 0) {
      return badRequest("Nenhum campo para atualizar");
    }

    const [updated] = await db
      .update(categorias)
      .set(updateData)
      .where(and(eq(categorias.id, id), eq(categorias.usuarioId, userId)))
      .returning();

    if (!updated) {
      return notFound();
    }

    // Propagar o novo nome só para os lançamentos da natureza da categoria: uma despesa e uma
    // receita podem ter categorias com o mesmo nome.
    if (updateData.nome) {
      if (existing.natureza === "receita") {
        await db
          .update(receita)
          .set({ categoria: updateData.nome })
          .where(and(eq(receita.usuarioId, existing.usuarioId), eq(receita.categoria, existing.nome)));
      } else {
        await db
          .update(despesa)
          .set({ categoria: updateData.nome })
          .where(and(eq(despesa.usuarioId, existing.usuarioId), eq(despesa.categoria, existing.nome)));
      }
    }

    return ok(updated);
  } catch (err) {
    console.error("Erro ao atualizar categoria:", err);
    if (err instanceof Error && err.message.includes("UNIQUE")) {
      return badRequest("Categoria já existe");
    }
    return badRequest(
      `Erro ao atualizar categoria: ${
        err instanceof Error ? err.message : "Erro desconhecido"
      }`
    );
  }
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { id: idParam } = await params;
    const id = parseId(idParam);
    if (!id) return badRequest("ID inválido");

    const [existing] = await db
      .select()
      .from(categorias)
      .where(and(eq(categorias.id, id), eq(categorias.usuarioId, userId)))
      .limit(1);

    if (!existing) {
      return notFound();
    }

    // Em uso = lançamentos da mesma natureza com esse nome, como o "em uso" da listagem.
    const [emUso] =
      existing.natureza === "receita"
        ? await db
            .select({ id: receita.id })
            .from(receita)
            .where(and(eq(receita.usuarioId, existing.usuarioId), eq(receita.categoria, existing.nome)))
            .limit(1)
        : await db
            .select({ id: despesa.id })
            .from(despesa)
            .where(and(eq(despesa.usuarioId, existing.usuarioId), eq(despesa.categoria, existing.nome)))
            .limit(1);

    if (emUso) {
      return badRequest(
        "Não é possível deletar esta categoria pois ela está sendo usada em despesas ou receitas"
      );
    }

    // Deletar permanentemente
    const [deleted] = await db
      .delete(categorias)
      .where(and(eq(categorias.id, id), eq(categorias.usuarioId, userId)))
      .returning();

    if (!deleted) {
      return notFound();
    }

    return ok(deleted);
  } catch (err) {
    console.error("Erro ao deletar categoria:", err);
    return badRequest(
      `Erro ao deletar categoria: ${
        err instanceof Error ? err.message : "Erro desconhecido"
      }`
    );
  }
}
