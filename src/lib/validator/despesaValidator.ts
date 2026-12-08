import { z } from "zod";
import { moneyString, dateYMD, statusEnum } from "./globalValidator";

export const createDespesaSchema = z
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

export const updateDespesaSchema = createDespesaSchema.partial().strict();

export {
  listaLancamentosQuerySchema as listDespesasQuerySchema,
  resumoLancamentosQuerySchema as resumoDespesasQuerySchema,
} from "./lancamentoListaValidator";

