import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Contador de tentativas por chave (`login:email:…`, `login:ip:…`, `cadastro:ip:…`, `senha:usuario:…`)
// dentro de uma janela que começa em `inicio`.
export const tentativaAcesso = sqliteTable("tentativa_acesso", {
  chave: text("chave").primaryKey(),
  falhas: integer("falhas").notNull(),
  inicio: integer("inicio").notNull(),
});
