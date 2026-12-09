"use client";

import { useQuery } from "@tanstack/react-query";
import { getQueryClient, invalidarCache } from "@/lib/config/queryClient";
import type { DreGrupo } from "@/lib/types/dre.types";
import { consultaCategorias, type OpcoesCategorias } from "@/lib/utils/consultas";

export interface Categoria {
  id: number;
  usuarioId: number;
  natureza: "despesa" | "receita";
  nome: string;
  ativo: boolean;
  dreGrupo: DreGrupo;
  emUso?: number;
}

export function useCategorias(opcoes: OpcoesCategorias = {}) {
  const client = getQueryClient();
  const consulta = useQuery(consultaCategorias(opcoes), client);

  return {
    categorias: consulta.isError ? [] : consulta.data ?? [],
    /** Ainda sem nenhuma lista: a primeira carga, ou sem usuário. */
    carregando: consulta.isPending,
    error: consulta.error ? consulta.error.message : null,
    // Renomear ou excluir uma categoria muda lançamentos, totais e relatório: o cache inteiro fica velho.
    refetch: invalidarCache,
  };
}
