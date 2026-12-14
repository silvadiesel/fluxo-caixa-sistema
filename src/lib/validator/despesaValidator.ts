import { z } from "zod";
import { moneyString, dateYMD, statusEnum, textoObrigatorio } from "./globalValidator";

export const createDespesaSchema = z
  .object({
    descricao: textoObrigatorio,
    categoria: textoObrigatorio,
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

