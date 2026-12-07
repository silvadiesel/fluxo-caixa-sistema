// O `useCalendario` falso dos testes da página; não é importado pela aplicação.
import { vi } from "vitest";
import type { useCalendario } from "./useCalendario";

export type Calendario = ReturnType<typeof useCalendario>;

export const hojeDeTeste = "2026-12-15";

export function calendarioFalso(dados: Partial<Calendario> = {}): Calendario {
    const base = {
        hoje: hojeDeTeste, visao: "mes", setVisao: vi.fn(), referencia: hojeDeTeste, selecionarDia: vi.fn(), mover: vi.fn(),
        irParaHoje: vi.fn(), textoPeriodo: "Dezembro 2026", aba: "dia", setAba: vi.fn(), versaoDados: 0,
        estado: "pronto", dados: null, contasPorDia: new Map(), contasDoDia: [], tentarDeNovo: vi.fn(),
        contaAberta: null, abrirConta: vi.fn(), paraBaixar: null, pedirBaixa: vi.fn(),
        baixar: vi.fn(), paraExcluir: null, pedirExclusao: vi.fn(), excluir: vi.fn(), editar: vi.fn(), novo: vi.fn(),
    } satisfies Calendario;
    return { ...base, ...dados };
}
