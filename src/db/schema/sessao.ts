import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./user";

// Uma linha por aparelho logado. O cookie leva o token; aqui fica só o SHA-256 dele,
// para quem ler o banco não conseguir se passar pelo usuário.
export const sessao = sqliteTable("sessao", {
  id: text("id").primaryKey(),
  usuarioId: integer("usuario_id")
    .references(() => user.id, { onDelete: "cascade" })
    .notNull(),
  expiraEm: integer("expira_em").notNull(),
});
