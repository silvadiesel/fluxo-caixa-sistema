import { index, integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { TipoInvestimento } from "@/lib/types/investimento.types";
import { user } from "./user";

export const investimento = sqliteTable("investimento", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    usuarioId: integer("usuario_id")
        .references(() => user.id, { onDelete: "cascade" })
        .notNull(),
    nome: text("nome", { length: 100 }).notNull(),
    tipo: text("tipo", { length: 20 }).$type<TipoInvestimento>().notNull(),
});

/** Cada valor que a pessoa anotou, com a data. O valor atual é o da data mais recente. */
export const investimentoValor = sqliteTable(
    "investimento_valor",
    {
        id: integer("id").primaryKey({ autoIncrement: true }),
        investimentoId: integer("investimento_id")
            .references(() => investimento.id, { onDelete: "cascade" })
            .notNull(),
        valor: real("valor").notNull(),
        data: text("data").notNull(),
    },
    (t) => [index("idx_investimento_valor_investimento").on(t.investimentoId)],
);
