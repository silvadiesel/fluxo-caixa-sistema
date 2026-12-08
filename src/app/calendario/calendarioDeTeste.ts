// O `useCalendario` falso dos testes da página; não é importado pela aplicação.
import { vi } from "vitest";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { diaCalendario, diasDaLista, diasDaSemana, diasDoCalendario } from "./calendarioUtils";
import type { useCalendario } from "./useCalendario";

export type Calendario = ReturnType<typeof useCalendario>;

export const hojeDeTeste = "2026-12-15";

/** `contas` monta os dias com as funções de verdade; o resto substitui o campo do mesmo nome. */
export function calendarioFalso({ contas = [], ...dados }: Partial<Calendario> & { contas?: ContaCalendario[] } = {}): Calendario {
    const referencia = dados.referencia ?? hojeDeTeste;
    const dias = diasDoCalendario(contas, hojeDeTeste);
    const diaDe = (data: string) => dias.get(data) ?? diaCalendario(data);
    const base = {
        hoje: hojeDeTeste, visao: "mes", setVisao: vi.fn(), referencia: hojeDeTeste, selecionarDia: vi.fn(), mover: vi.fn(),
        irParaHoje: vi.fn(), textoPeriodo: "Dezembro 2026", aba: "dia", setAba: vi.fn(), versaoDados: 0,
        estado: "pronto", dados: null, diaDe, diaSelecionado: diaDe(referencia), semana: diasDaSemana(referencia, diaDe),
        lista: diasDaLista(referencia, dias), tentarDeNovo: vi.fn(),
        contaAberta: null, abrirConta: vi.fn(), listaAberta: null, abrirLista: vi.fn(), paraBaixar: null, pedirBaixa: vi.fn(),
        baixar: vi.fn(), paraExcluir: null, pedirExclusao: vi.fn(), excluir: vi.fn(), editar: vi.fn(), novo: vi.fn(),
    } satisfies Calendario;
    return { ...base, ...dados };
}
