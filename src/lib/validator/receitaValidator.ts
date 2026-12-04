import { z } from "zod";
import { moneyString, dateYMD, statusEnum } from "./globalValidator";
import type { receita as receitaTable } from "@/db/schema/receita";

export const createReceitaSchema = z
  .object({
    descricao: z.string().min(1),
    categoria: z.string().min(1),
    valor: moneyString,
    data: dateYMD,
    status: statusEnum,
    observacoes: z.string().nullish(),
    usuarioId: z.coerce.number().int().positive(),
  })
  .strict();

export const updateReceitaSchema = createReceitaSchema.partial().strict();

export {
  listaLancamentosQuerySchema as listReceitasQuerySchema,
  resumoLancamentosQuerySchema as resumoReceitasQuerySchema,
} from "./lancamentoListaValidator";

export type ReceitaInsert = typeof receitaTable.$inferInsert;
export type ReceitaSelect = typeof receitaTable.$inferSelect;
