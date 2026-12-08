import { db } from "@/db/connection";
import { categorias } from "@/db/schema/categorias";
import { despesa } from "@/db/schema/despesa";
import { parteMigrada, partesLegadas } from "@/lib/utils/partesLegadas";
import { eq, sql } from "drizzle-orm";

// Em produção: `--gravar --producao` logo antes do merge na `main` (categoria criada ou renomeada
// antes disso ficaria sem a parte certa) e só `--conferir` depois do deploy. Com a tela nova no ar,
// `--gravar` recalcularia a parte pelo nome e desfaria a escolha feita em Configurações.
const DATABASE_DE_DEV = "libsql://controle-fluxo-caixa-dev-larialves.aws-us-east-1.turso.io";
const args = process.argv.slice(2);
const gravar = args.includes("--gravar");
const conferir = args.includes("--conferir");
const producao = args.includes("--producao");
const url = process.env.TURSO_DATABASE_URL ?? "";

if (gravar === conferir) {
    console.error("Uso: bun scripts/migrar-partes-dre.ts --conferir | --gravar [--producao]");
    process.exit(1);
}
console.log(`Database: ${url || "(vazio)"}`);
if (gravar && url !== DATABASE_DE_DEV && !url.startsWith("file:") && !producao) {
    console.error("Gravação recusada: esta não é a database de desenvolvimento. Para gravar em produção, repita com --producao.");
    process.exit(1);
}

const real = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const lista = await db.select().from(categorias).where(eq(categorias.natureza, "despesa"));
const somas = await db
    .select({
        usuarioId: despesa.usuarioId,
        categoria: despesa.categoria,
        total: sql<number>`coalesce(sum(${despesa.valor}), 0)`,
    })
    .from(despesa)
    .groupBy(despesa.usuarioId, despesa.categoria);
const somaDe = new Map(somas.map((s) => [`${s.usuarioId}|${s.categoria}`, Number(s.total)]));
const cadastradas = new Set(lista.map((c) => `${c.usuarioId}|${c.nome}`));

const maisDeUma = lista.filter((c) => partesLegadas(c).length > 1);
const semCadastro = somas.filter((s) => {
    if (cadastradas.has(`${s.usuarioId}|${s.categoria}`)) return false;
    const partes = partesLegadas({ nome: s.categoria ?? "", dreGrupo: null, dreSubgrupo: null });
    return partes.length > 0 && !(partes.length === 1 && partes[0] === "DESPESA_OPERACIONAL");
});
const mudam = lista.filter((c) => c.dreGrupo !== parteMigrada(c));

if (conferir) {
    console.log(`\nSomava em mais de uma parte (${maisDeUma.length}) — o total do relatório muda:`);
    for (const c of maisDeUma) {
        console.log(`  conta ${c.usuarioId} | ${c.nome} | ${partesLegadas(c).join(" + ")} | ${real(somaDe.get(`${c.usuarioId}|${c.nome}`) ?? 0)}`);
    }
    console.log(`\nLançamentos sem categoria cadastrada cuja regra antiga não dava Despesas operacionais (${semCadastro.length}) — o total muda:`);
    for (const s of semCadastro) {
        console.log(`  conta ${s.usuarioId} | ${s.categoria} | ${real(Number(s.total))}`);
    }
    console.log(`\nCategorias cuja parte gravada muda (${mudam.length}) — só informativo, o total não muda:`);
    for (const c of mudam) {
        console.log(`  conta ${c.usuarioId} | ${c.nome} | ${c.dreGrupo ?? "(vazio)"} -> ${parteMigrada(c)} | ${real(somaDe.get(`${c.usuarioId}|${c.nome}`) ?? 0)}`);
    }
    if (maisDeUma.length === 0 && semCadastro.length === 0) console.log("\nNada muda nos totais.");
} else {
    for (const c of mudam) {
        await db
            .update(categorias)
            .set({ dreGrupo: parteMigrada(c) })
            .where(eq(categorias.id, c.id));
    }
    console.log(`\n${mudam.length} categorias atualizadas.`);
}
process.exit(0);
