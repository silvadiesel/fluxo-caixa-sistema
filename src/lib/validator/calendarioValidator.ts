import { z } from "zod";
import { dateYMD } from "./globalValidator";

export const calendarioQuerySchema = z
    .object({
        inicio: dateYMD,
        fim: dateYMD,
        hoje: z.iso.date(),
    })
    .strict()
    .superRefine((q, ctx) => {
        if (q.inicio > q.fim) {
            ctx.addIssue({
                code: "custom",
                path: ["fim"],
                message: "A data final deve ser igual ou posterior à data inicial.",
            });
        }
    });

export type CalendarioQuery = z.infer<typeof calendarioQuerySchema>;

export const calendarioAtrasadasQuerySchema = z
    .object({
        hoje: z.iso.date(),
        // Sem teto: o "Ver mais" soma 20 a cada toque, e a lista é só do usuário da sessão.
        limite: z.coerce.number().int().min(1),
    })
    .strict();
