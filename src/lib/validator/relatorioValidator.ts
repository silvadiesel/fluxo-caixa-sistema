import { z } from "zod";
import { dateYMD } from "./globalValidator";

export const relatorioQuerySchema = z
    .object({ dataInicial: dateYMD, dataFinal: dateYMD })
    .refine((q) => q.dataInicial <= q.dataFinal, {
        path: ["dataFinal"],
        message: "A data final deve ser igual ou posterior à data inicial.",
    });
