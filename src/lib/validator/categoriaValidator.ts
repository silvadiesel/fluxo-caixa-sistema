import { z } from "zod";
import { PARTES_DESPESA } from "@/lib/types/dre.types";

export const createCategoriaSchema = z.object({
  usuarioId: z.number().int().positive(),
  natureza: z.enum(["despesa", "receita"]),
  nome: z.string().min(1).max(100),
  dreGrupo: z.enum(PARTES_DESPESA).optional(),
});

export const updateCategoriaSchema = z
  .object({
    nome: z.string().min(1).max(100).optional(),
    ativo: z.boolean().optional(),
    dreGrupo: z.enum(PARTES_DESPESA).optional(),
  })
  .refine(
    (data) =>
      data.nome !== undefined ||
      data.ativo !== undefined ||
      data.dreGrupo !== undefined,
    {
      message: "Pelo menos um campo deve ser fornecido para atualização",
    }
  );

export const listCategoriasQuerySchema = z.object({
  usuarioId: z.coerce.number().int().positive(),
  natureza: z.enum(["despesa", "receita"]).optional(),
  // stringbool: com coerce.boolean, "false" vira true (string não vazia).
  incluirInativas: z.stringbool().optional().default(false),
  incluirUso: z.stringbool().optional().default(false),
});

export type CreateCategoriaInput = z.infer<typeof createCategoriaSchema>;
export type UpdateCategoriaInput = z.infer<typeof updateCategoriaSchema>;
export type ListCategoriasQuery = z.infer<typeof listCategoriasQuerySchema>;
