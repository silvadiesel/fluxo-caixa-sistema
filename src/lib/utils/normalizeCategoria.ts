/** Mantém o nome como foi digitado (siglas como IPVA continuam em maiúsculas): só tira espaços sobrando e põe maiúscula na primeira letra. */
export function normalizeCategoriaNome(nome: string): string {
  const limpo = (nome ?? "").trim().replace(/\s+/g, " ");
  return limpo.charAt(0).toLocaleUpperCase("pt-BR") + limpo.slice(1);
}

/** Dois nomes que só diferem em maiúsculas e minúsculas são a mesma categoria. */
export function mesmoNomeDeCategoria(a: string, b: string): boolean {
  return normalizeCategoriaNome(a).toLocaleLowerCase("pt-BR") === normalizeCategoriaNome(b).toLocaleLowerCase("pt-BR");
}
