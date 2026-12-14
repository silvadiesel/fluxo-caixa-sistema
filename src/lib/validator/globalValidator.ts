import { z } from "zod";
// Arredonda antes de conferir: 0,001 viraria R$ 0,00 gravado.
export const moneyString = z.coerce
    .number()
    .transform((n) => Math.round(n * 100) / 100)
    .pipe(z.number().positive().max(999_999_999.99))
    .transform((n) => n.toFixed(2));

// Só `YYYY-MM-DD` de um dia que existe: "2026-02-30" e data com hora seriam gravadas como outro dia.
export const dateYMD = z.iso.date().refine((d) => d >= "1900-01-01" && d <= "2100-12-31", {
    message: "Data fora do intervalo aceito.",
});

export const textoObrigatorio = z.string().trim().min(1);

export const statusEnum = z.enum(["pago", "pendente", "cancelado"]);
