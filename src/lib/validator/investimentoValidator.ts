import { z } from "zod";
import { TIPOS_INVESTIMENTO } from "@/lib/types/investimento.types";
import { dateYMD, textoObrigatorio } from "./globalValidator";

// Diferente de receita e despesa, zero vale: o cofrinho pode ter sido esvaziado.
const valorInvestimento = z.coerce
    .number()
    .transform((n) => Math.round(n * 100) / 100)
    .pipe(z.number().min(0).max(999_999_999.99));

const nome = textoObrigatorio.max(100);

// Valor com data futura entraria no total mas não no gráfico nem na variação, que param em hoje.
// O "hoje" do servidor é o UTC, à frente do Brasil: à noite ainda aceita o dia seguinte, nunca recusa o dia certo.
const dataAteHoje = dateYMD.refine((d) => d <= new Date().toISOString().slice(0, 10), {
    message: "A data não pode ser depois de hoje.",
});

export const createInvestimentoSchema = z.object({
    nome,
    tipo: z.enum(TIPOS_INVESTIMENTO),
    valor: valorInvestimento,
    data: dataAteHoje,
});

export const updateInvestimentoSchema = z
    .object({ nome: nome.optional(), tipo: z.enum(TIPOS_INVESTIMENTO).optional() })
    .refine((d) => d.nome !== undefined || d.tipo !== undefined, { message: "Nada para atualizar" });

export const createValorSchema = z.object({ valor: valorInvestimento, data: dataAteHoje });

export const updateValorSchema = z
    .object({ valor: valorInvestimento.optional(), data: dataAteHoje.optional() })
    .refine((d) => d.valor !== undefined || d.data !== undefined, { message: "Nada para atualizar" });

export const ativoSchema = z.object({ ativo: z.boolean() });
