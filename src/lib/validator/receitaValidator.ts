import { z } from "zod";
import { moneyString, dateYMD, statusEnum } from "./globalValidator";
import type { receita as receitaTable } from "@/db/schema/receita";
import type { OrdemLista } from "@/lib/types/receitaLista.types";
import { MAXIMO_DE_MESES, quantidadeDeMeses } from "@/lib/utils/periodo";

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

// O dia 31 também funciona como limite textual em meses mais curtos.
const fimDoMes = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-31$/);
const filtrosReceitas = {
    categoria: z.string().optional(),
    texto: z.string().max(200).optional(),
    status: statusEnum.optional(),
    atrasadas: z.literal("1").optional(),
};

export const listReceitasQuerySchema = z
  .object({
    ...filtrosReceitas,
    usuarioId: z.coerce.number().int().positive().optional(),
    dataInicial: dateYMD.optional(),
    dataFinal: z.union([fimDoMes, dateYMD]).optional(),
    ordem: z.enum(["hoje", "novas", "antigas"] satisfies OrdemLista[]).default("novas"),
    hoje: z.iso.date().optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict()
  .superRefine((q, ctx) => {
    if (!q.hoje && (q.ordem === "hoje" || q.atrasadas === "1")) {
      ctx.addIssue({
        code: "custom",
        path: ["hoje"],
        message: "Informe a data de hoje para ordenar por hoje ou filtrar atrasadas.",
      });
    }
  });

export const resumoReceitasQuerySchema = z
  .object({
    ...filtrosReceitas,
    hoje: z.iso.date(),
    dataInicial: z.iso.date(),
    dataFinal: z.union([z.iso.date(), fimDoMes]),
  })
  .strict()
  .superRefine((q, ctx) => {
    if (q.dataInicial > q.dataFinal) {
      ctx.addIssue({
        code: "custom",
        path: ["dataFinal"],
        message: "A data final deve ser igual ou posterior à data inicial.",
      });
    } else if (quantidadeDeMeses(q.dataInicial.slice(0, 7), q.dataFinal.slice(0, 7)) > MAXIMO_DE_MESES) {
      ctx.addIssue({
        code: "custom",
        path: ["dataFinal"],
        message: "O período pode ter no máximo 5 anos.",
      });
    }
  });

export type ReceitaInsert = typeof receitaTable.$inferInsert;
export type ReceitaSelect = typeof receitaTable.$inferSelect;
