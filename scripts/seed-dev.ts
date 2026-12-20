import "dotenv/config";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql/node";
import { categorias } from "@/db/schema/categorias";
import { despesa } from "@/db/schema/despesa";
import { investimento, investimentoValor } from "@/db/schema/investimento";
import { receita } from "@/db/schema/receita";
import { sessao } from "@/db/schema/sessao";
import { tentativaAcesso } from "@/db/schema/tentativaAcesso";
import { user } from "@/db/schema/user";
import { hashPassword } from "@/lib/auth/password";
import type { DreGrupo, DreSubgrupo } from "@/lib/types/dre.types";
import type { TipoInvestimento } from "@/lib/types/investimento.types";

// O seed apaga todas as tabelas: só roda num arquivo local ou numa database desta lista.
const DATABASES_DE_DEV = ["libsql://controle-fluxo-caixa-dev-larialves.aws-us-east-1.turso.io"];
const url = process.env.TURSO_DATABASE_URL ?? "";
if (!DATABASES_DE_DEV.includes(url) && !url.startsWith("file:")) {
  console.error(`Seed recusado: "${url || "(vazio)"}" não é uma database de desenvolvimento.`);
  process.exit(1);
}

const db = drizzle(createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN }));

// RNG determinístico: o mesmo seed gera sempre os mesmos dados.
let state = 20240101;
function rand() {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = <T>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
const between = (min: number, max: number) => Math.round((min + rand() * (max - min)) * 100) / 100;

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, d.getDate());

const hoje = new Date();
hoje.setHours(0, 0, 0, 0);
const inicio = new Date(hoje.getFullYear() - 2, 0, 1);
const fim = addMonths(hoje, 6);
// Mês inteiro sem lançamentos, para testar os estados vazios.
const mesVazio = `${hoje.getFullYear() - 1}-03`;

type Natureza = "despesa" | "receita";
type CategoriaSeed = { nome: string; grupo: DreGrupo; subgrupo: DreSubgrupo; ativo?: boolean };

const categoriasDespesa: CategoriaSeed[] = [
  { nome: "Fornecedores de Peças", grupo: "CUSTO_PRODUTO_SERVICO", subgrupo: "FORNECEDORES" },
  { nome: "Óleo e Lubrificantes", grupo: "CUSTO_PRODUTO_SERVICO", subgrupo: "FORNECEDORES" },
  { nome: "Serviços de Terceiros", grupo: "CUSTO_PRODUTO_SERVICO", subgrupo: "SERVICOS_TERCEIROS" },
  { nome: "Retífica Terceirizada", grupo: "CUSTO_PRODUTO_SERVICO", subgrupo: "SERVICOS_TERCEIROS" },
  { nome: "Salários", grupo: "DESPESA_OPERACIONAL", subgrupo: "SALARIOS" },
  { nome: "Pró-labore", grupo: "DESPESA_OPERACIONAL", subgrupo: "PRO_LABORE" },
  { nome: "FGTS e INSS", grupo: "DESPESA_OPERACIONAL", subgrupo: "IMPOSTO_SOBRE_FOLHA" },
  { nome: "Aluguel", grupo: "DESPESA_OPERACIONAL", subgrupo: "DESP_OFICINA" },
  { nome: "Manutenção da Oficina", grupo: "DESPESA_OPERACIONAL", subgrupo: "DESP_OFICINA" },
  { nome: "Ferramentas", grupo: "DESPESA_OPERACIONAL", subgrupo: "DESP_OFICINA" },
  { nome: "Água, Luz e Internet", grupo: "DESPESA_OPERACIONAL", subgrupo: "AGUA_LUZ_INTERNET" },
  { nome: "Telefone", grupo: "DESPESA_OPERACIONAL", subgrupo: "AGUA_LUZ_INTERNET" },
  { nome: "Contador", grupo: "DESPESA_OPERACIONAL", subgrupo: "CONTADOR_PROGRAMAS" },
  { nome: "Sistemas e Programas", grupo: "DESPESA_OPERACIONAL", subgrupo: "CONTADOR_PROGRAMAS" },
  { nome: "Despesas Pessoais", grupo: "DESPESA_OPERACIONAL", subgrupo: "DESPESAS_PESSOAIS" },
  { nome: "Combustível", grupo: "DESPESA_OPERACIONAL", subgrupo: "OUTROS" },
  { nome: "Alimentação", grupo: "DESPESA_OPERACIONAL", subgrupo: "OUTROS" },
  { nome: "Marketing", grupo: "DESPESA_OPERACIONAL", subgrupo: "OUTROS" },
  { nome: "Simples Nacional", grupo: "IMPOSTO_SOBRE_RECEITA", subgrupo: "SIMPLES" },
  { nome: "ICMS", grupo: "IMPOSTO_SOBRE_RECEITA", subgrupo: "ICMS" },
  { nome: "Empréstimo Banco", grupo: "DESPESA_FINANCEIRA", subgrupo: "EMPRESTIMOS" },
  { nome: "Tarifas Bancárias", grupo: "DESPESA_FINANCEIRA", subgrupo: "JUROS_TAXAS" },
  { nome: "Juros e Multas", grupo: "DESPESA_FINANCEIRA", subgrupo: "JUROS_TAXAS" },
  { nome: "Diversos", grupo: "OUTROS", subgrupo: "OUTROS" },
  { nome: "Categoria Antiga Desativada", grupo: "OUTROS", subgrupo: "OUTROS", ativo: false },
];

const categoriasReceita: CategoriaSeed[] = [
  { nome: "Serviços de Oficina", grupo: "RECEITA_BRUTA", subgrupo: "OUTROS" },
  { nome: "Venda de Peças", grupo: "RECEITA_BRUTA", subgrupo: "OUTROS" },
  { nome: "Retífica de Motor", grupo: "RECEITA_BRUTA", subgrupo: "OUTROS" },
  { nome: "Contrato de Frota", grupo: "RECEITA_BRUTA", subgrupo: "OUTROS" },
  { nome: "Rendimentos", grupo: "OUTROS", subgrupo: "OUTROS" },
  { nome: "Reembolsos", grupo: "OUTROS", subgrupo: "OUTROS" },
  { nome: "Receita Antiga Desativada", grupo: "OUTROS", subgrupo: "OUTROS", ativo: false },
];

const clientes = [
  "Transportadora São José", "José Antônio", "Agropecuária Paraná", "Mecânica Irmãos Löw",
  "Frota Municipal", "Cooperativa Água Verde", "João Conceição", "Logística Ipê", "Fazenda Três Corações",
  "Ônibus Cidade Sorriso", "Marcelo Araújo", "Construtora Avenida", "Expresso Maringá",
];
const pecas = ["bico injetor", "bomba injetora", "turbina", "filtro de óleo", "embreagem", "junta do cabeçote", "radiador", "correia dentada"];
const fornecedores = ["Bosch Diesel", "Distribuidora Peças Sul", "Auto Peças Paraná", "Lubrificantes Ação", "Cummins"];

const observacoesCurtas = [
  "Pago via PIX.", "Boleto enviado por e-mail.", "Conferir nota fiscal.", "Cliente pediu desconto à vista.",
  "Parcelado no cartão da empresa.", "Atenção: vencimento cai no feriado.", "Pagamento em espécie.",
];
const observacaoLonga =
  "Serviço completo de revisão do motor com troca de bicos injetores, regulagem da bomba injetora e limpeza do sistema de arrefecimento. " +
  "O cliente autorizou por telefone a troca adicional da junta do cabeçote após o diagnóstico, que não estava no orçamento inicial. " +
  "Combinado pagamento em duas etapas: metade na entrega do veículo e o restante após 30 dias, mediante conferência da nota fiscal. " +
  "Garantia de 90 dias para as peças e 30 dias para a mão de obra. Observação registrada para consulta caso o cliente questione a cobrança.";

function observacao() {
  const r = rand();
  if (r < 0.04) return observacaoLonga;
  if (r < 0.3) return pick(observacoesCurtas);
  return null;
}

type Lancamento = {
  descricao: string;
  categoria: string;
  valor: number;
  data: string;
  status: string;
  observacoes: string | null;
};

function statusPara(data: Date, emAtrasoChance: number) {
  if (rand() < 0.04) return "cancelado";
  if (data > hoje) return "pendente";
  // Lançamentos dos últimos 90 dias podem estar vencidos (pendentes no passado).
  const diasAtras = (hoje.getTime() - data.getTime()) / 86400000;
  if (diasAtras <= 90 && rand() < emAtrasoChance) return "pendente";
  return "pago";
}

function lanc(descricao: string, categoria: string, valor: number, data: Date, emAtraso = 0.12): Lancamento {
  return { descricao, categoria, valor, data: ymd(data), status: statusPara(data, emAtraso), observacoes: observacao() };
}

function gerarDespesas(): Lancamento[] {
  const rows: Lancamento[] = [];
  for (let m = new Date(inicio); m <= fim; m = addMonths(m, 1)) {
    const y = m.getFullYear();
    const mo = m.getMonth();
    const dia = (d: number) => new Date(y, mo, d);

    rows.push(lanc("Aluguel do galpão", "Aluguel", 4800, dia(5)));
    rows.push(lanc("Folha de pagamento", "Salários", between(18000, 23000), dia(5)));
    rows.push(lanc("Pró-labore", "Pró-labore", 7000, dia(5)));
    rows.push(lanc("FGTS e INSS da folha", "FGTS e INSS", between(4200, 5100), dia(20)));
    rows.push(lanc("Conta de luz (Copel)", "Água, Luz e Internet", between(900, 1800), dia(12)));
    rows.push(lanc("Conta de água (Sanepar)", "Água, Luz e Internet", between(120, 260), dia(15)));
    rows.push(lanc("Internet fibra", "Água, Luz e Internet", 189.9, dia(10)));
    rows.push(lanc("Honorários do contador", "Contador", 1100, dia(10)));
    rows.push(lanc("Sistema de gestão", "Sistemas e Programas", 249, dia(8)));
    rows.push(lanc("DAS Simples Nacional", "Simples Nacional", between(6000, 11000), dia(20)));
    rows.push(lanc("Tarifa do pacote bancário", "Tarifas Bancárias", 79.9, dia(1)));
    if (mo % 3 === 0) rows.push(lanc("ICMS substituição tributária", "ICMS", between(1500, 4000), dia(25)));

    const avulsas = 30 + Math.floor(rand() * 25);
    for (let i = 0; i < avulsas; i++) {
      const d = dia(1 + Math.floor(rand() * 28));
      const r = rand();
      if (r < 0.35) rows.push(lanc(`Compra de ${pick(pecas)} - ${pick(fornecedores)}`, "Fornecedores de Peças", between(150, 6500), d));
      else if (r < 0.45) rows.push(lanc(`Óleo diesel e lubrificantes - ${pick(fornecedores)}`, "Óleo e Lubrificantes", between(300, 2800), d));
      else if (r < 0.55) rows.push(lanc("Retífica de cabeçote terceirizada", "Retífica Terceirizada", between(800, 4500), d));
      else if (r < 0.65) rows.push(lanc("Abastecimento caminhão guincho", "Combustível", between(250, 900), d));
      else if (r < 0.73) rows.push(lanc("Almoço da equipe", "Alimentação", between(60, 420), d));
      else if (r < 0.8) rows.push(lanc("Manutenção do elevador hidráulico", "Manutenção da Oficina", between(200, 3000), d));
      else if (r < 0.86) rows.push(lanc("Compra de ferramentas", "Ferramentas", between(80, 2500), d));
      else if (r < 0.9) rows.push(lanc("Anúncio em rede social", "Marketing", between(100, 600), d));
      else if (r < 0.95) rows.push(lanc("Despesa pessoal", "Despesas Pessoais", between(50, 1500), d));
      else rows.push(lanc("Despesas diversas", "Diversos", between(10, 400), d));
    }
  }

  // Compras parceladas, no mesmo formato que o modal grava: "Descrição (n/N)".
  const parceladas: [string, string, number, number, Date][] = [
    ["Compra do elevador automotivo", "Ferramentas", 12, 1850, new Date(inicio.getFullYear(), 3, 10)],
    ["Empréstimo capital de giro", "Empréstimo Banco", 24, 3120.45, new Date(inicio.getFullYear(), 6, 15)],
    ["Scanner de diagnóstico diesel", "Ferramentas", 10, 980, addMonths(hoje, -7)],
    ["Reforma do telhado", "Manutenção da Oficina", 6, 2250, addMonths(hoje, -2)],
    ["Compressor de ar", "Ferramentas", 3, 1433.33, addMonths(hoje, -1)],
  ];
  for (const [desc, cat, n, valor, primeira] of parceladas) {
    for (let p = 1; p <= n; p++) {
      rows.push(lanc(`${desc} (${p}/${n})`, cat, valor, addMonths(primeira, p - 1), 0.3));
    }
  }

  // Dia cheio no mês corrente, para o calendário mostrar o resumo "N despesas".
  const diaCheio = new Date(hoje.getFullYear(), hoje.getMonth(), Math.min(hoje.getDate() + 3, 28));
  for (let i = 1; i <= 9; i++) {
    rows.push({ descricao: `Boleto fornecedor ${i}`, categoria: "Fornecedores de Peças", valor: between(200, 3000), data: ymd(diaCheio), status: "pendente", observacoes: null });
  }

  // Valores extremos e textos no limite.
  rows.push({ descricao: "Ajuste de centavos", categoria: "Tarifas Bancárias", valor: 0.01, data: ymd(addDays(hoje, -3)), status: "pago", observacoes: null });
  rows.push({ descricao: "Compra de caminhão guincho usado", categoria: "Diversos", valor: 285000, data: ymd(addDays(hoje, -40)), status: "pago", observacoes: observacaoLonga });
  rows.push({ descricao: "Descrição muito longa para testar quebra de linha nas tabelas e nos cards do celular, com fornecedor, número da nota fiscal 000123456 e referência do pedido de compra", categoria: "Fornecedores de Peças", valor: 1234.56, data: ymd(addDays(hoje, -1)), status: "pendente", observacoes: null });
  rows.push({ descricao: "Multa por atraso do DAS", categoria: "Juros e Multas", valor: 87.12, data: ymd(addDays(hoje, -15)), status: "pendente", observacoes: "Vencida, pagar junto com o próximo." });

  return rows.filter((r) => !r.data.startsWith(mesVazio));
}

function gerarReceitas(): Lancamento[] {
  const rows: Lancamento[] = [];
  for (let d = new Date(inicio); d <= fim; d = addDays(d, 1)) {
    const diaSemana = d.getDay();
    if (diaSemana === 0) continue;
    const futuro = d > hoje;
    const quantos = futuro ? (rand() < 0.25 ? 1 : 0) : diaSemana === 6 ? Math.floor(rand() * 3) : 2 + Math.floor(rand() * 4);
    for (let i = 0; i < quantos; i++) {
      const r = rand();
      if (r < 0.5) rows.push(lanc(`Serviço - ${pick(clientes)}`, "Serviços de Oficina", between(180, 7500), d, 0.15));
      else if (r < 0.82) rows.push(lanc(`Venda de ${pick(pecas)} - ${pick(clientes)}`, "Venda de Peças", between(90, 4800), d, 0.1));
      else if (r < 0.94) rows.push(lanc(`Retífica completa - ${pick(clientes)}`, "Retífica de Motor", between(3500, 18000), d, 0.2));
      else rows.push(lanc("Reembolso de frete", "Reembolsos", between(40, 600), d));
    }
  }

  for (let m = new Date(inicio); m <= fim; m = addMonths(m, 1)) {
    const y = m.getFullYear();
    const mo = m.getMonth();
    rows.push(lanc("Contrato de manutenção - Frota Municipal", "Contrato de Frota", 15000, new Date(y, mo, 10), 0.25));
    rows.push(lanc("Rendimento da aplicação", "Rendimentos", between(80, 450), new Date(y, mo, 28)));
  }

  // Receita parcelada recebida aos poucos.
  for (let p = 1; p <= 4; p++) {
    rows.push(lanc(`Retífica motor Scania - Expresso Maringá (${p}/4)`, "Retífica de Motor", 4750, addMonths(addDays(hoje, -50), p - 1), 0.5));
  }

  return rows.filter((r) => !r.data.startsWith(mesVazio));
}

async function emLotes(rows: Lancamento[], usuarioId: number, inserir: (lote: (Lancamento & { usuarioId: number })[]) => Promise<unknown>) {
  const CHUNK = 500;
  for (let i = 0; i < rows.length; i += CHUNK) {
    await inserir(rows.slice(i, i + CHUNK).map((r) => ({ ...r, usuarioId })));
  }
}

// Investimentos da conta principal: um valor anotado por mês, com depósitos e uma retirada na poupança.
type InvestimentoSeed = { nome: string; tipo: TipoInvestimento; meses: number; inicial: number; passo: number; dia: number };
const investimentosSeed: InvestimentoSeed[] = [
  { nome: "Cofrinho Nubank", tipo: "cofrinho", meses: 5, inicial: 1800, passo: 360, dia: 14 },
  { nome: "CDB Inter 120% CDI", tipo: "renda_fixa", meses: 4, inicial: 8000, passo: 1500, dia: 10 },
  { nome: "Poupança Caixa", tipo: "poupanca", meses: 3, inicial: 2155.1, passo: -142.27, dia: 2 },
  { nome: "Tesouro Selic 2029", tipo: "renda_fixa", meses: 3, inicial: 7462, passo: 276.65, dia: 28 },
];

async function inserirInvestimentos(usuarioId: number) {
  for (const s of investimentosSeed) {
    const [inv] = await db.insert(investimento).values({ usuarioId, nome: s.nome, tipo: s.tipo }).returning();
    const valores = Array.from({ length: s.meses }, (_, i) => {
      const mes = addMonths(hoje, i - (s.meses - 1));
      const dia = new Date(mes.getFullYear(), mes.getMonth(), Math.min(s.dia, hoje.getDate()));
      return { investimentoId: inv.id, valor: Math.round((s.inicial + s.passo * i) * 100) / 100, data: ymd(dia) };
    });
    await db.insert(investimentoValor).values(valores);
  }
}

async function main() {
  console.log(`Seed em ${url}`);

  await db.delete(investimentoValor);
  await db.delete(investimento);
  await db.delete(receita);
  await db.delete(despesa);
  await db.delete(categorias);
  await db.delete(sessao);
  await db.delete(tentativaAcesso);
  await db.delete(user);

  const senha = await hashPassword("dev12345");
  const [principal] = await db.insert(user).values({ nome: "Mabi Dev", email: "dev@mabi.local", senha, investimentosAtivo: true }).returning();
  const [outra] = await db.insert(user).values({ nome: "Outra Conta", email: "outra@mabi.local", senha, investimentosAtivo: true }).returning();

  const cats = (usuarioId: number, natureza: Natureza, lista: CategoriaSeed[]) =>
    lista.map((c) => ({ usuarioId, natureza, nome: c.nome, dreGrupo: c.grupo, dreSubgrupo: c.subgrupo, ativo: c.ativo ?? true }));
  await db.insert(categorias).values([
    ...cats(principal.id, "despesa", categoriasDespesa),
    ...cats(principal.id, "receita", categoriasReceita),
    ...cats(outra.id, "despesa", categoriasDespesa.slice(0, 3)),
    ...cats(outra.id, "receita", categoriasReceita.slice(0, 2)),
  ]);

  const despesas = gerarDespesas();
  const receitas = gerarReceitas();
  await emLotes(despesas, principal.id, (lote) => db.insert(despesa).values(lote));
  await emLotes(receitas, principal.id, (lote) => db.insert(receita).values(lote));

  // A segunda conta tem poucos dados e nomes próprios: se aparecerem na conta principal, há vazamento entre usuários.
  await db.insert(despesa).values({ usuarioId: outra.id, descricao: "OUTRA CONTA - aluguel", categoria: categoriasDespesa[0].nome, valor: 999, data: ymd(hoje), status: "pendente" });
  await db.insert(receita).values({ usuarioId: outra.id, descricao: "OUTRA CONTA - venda", categoria: categoriasReceita[0].nome, valor: 999, data: ymd(hoje), status: "pago" });

  await inserirInvestimentos(principal.id);
  const [daOutra] = await db.insert(investimento).values({ usuarioId: outra.id, nome: "OUTRA CONTA - cofrinho", tipo: "cofrinho" }).returning();
  await db.insert(investimentoValor).values({ investimentoId: daOutra.id, valor: 999, data: ymd(hoje) });

  console.log(`Usuários: dev@mabi.local e outra@mabi.local (senha dev12345)`);
  console.log(`Despesas: ${despesas.length} | Receitas: ${receitas.length} | Mês vazio: ${mesVazio}`);
  console.log(`Investimentos: ${investimentosSeed.length} na conta principal, 1 na outra`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
