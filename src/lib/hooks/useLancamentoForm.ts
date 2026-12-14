"use client";

import { useRef, useState } from "react";
import dayjs from "@/lib/config/dayjs.config";
import { useAuth } from "@/lib/hooks/useAuth";
import { useParcelas } from "@/lib/hooks/useParcelas";
import type {
    ApiResponse,
    Lancamento,
    StatusLancamento,
    TipoLancamento,
} from "@/lib/types/lancamento.types";
import type { ModeloLancamento } from "@/lib/types/dicas.types";
import { avisoErro, avisoOk } from "@/lib/utils/avisos";
import { formatarValor, lerValor, textosDoTipo } from "@/lib/utils/lancamento";

const MAX_PARCELAS = 60;

interface ParcelaForm {
    numero: number;
    valor: string;
    data: string;
}

interface UseLancamentoFormOpcoes {
    tipo: TipoLancamento;
    lancamento?: Lancamento;
    dataInicial?: string;
    /** Valores de partida de um lançamento novo (o "+ Categoria" das Dicas). */
    modelo?: ModeloLancamento;
    onSalvo(): void;
}

const paraData = (ymd: string) => dayjs(ymd).toDate();
const soDinheiro = (texto: string) => texto.replace(/[^\d.,]/g, "");

export function useLancamentoForm({
    tipo,
    lancamento,
    dataInicial,
    modelo,
    onSalvo,
}: UseLancamentoFormOpcoes) {
    const { user } = useAuth();
    const { endpoint } = textosDoTipo(tipo);
    const editando = !!lancamento;

    const inicial = lancamento ?? modelo;
    const [valor, setValorTexto] = useState(inicial ? formatarValor(inicial.valor) : "");
    const [descricao, setDescricao] = useState(inicial?.descricao ?? "");
    const [categoria, setCategoria] = useState(inicial?.categoria ?? "");
    const [data, setDataTexto] = useState(
        lancamento?.data ?? dataInicial ?? dayjs().format("YYYY-MM-DD"),
    );
    const [status, setStatus] = useState<StatusLancamento>(lancamento?.status ?? "pendente");
    const [observacoes, setObservacoes] = useState(lancamento?.observacoes ?? "");
    const [observacaoAberta, setObservacaoAberta] = useState(!!lancamento?.observacoes?.trim());
    const [erros, setErros] = useState<Record<string, string>>({});
    const [enviando, setEnviando] = useState(false);
    // O estado só muda no próximo render; a ref barra o segundo clique que chega antes dele.
    const enviandoRef = useRef(false);

    const p = useParcelas();
    const valorNumero = lerValor(valor);
    const podeParcelar =
        !editando &&
        valorNumero > 0 &&
        descricao.trim() !== "" &&
        categoria.trim() !== "" &&
        data !== "";
    const comParcelas = !editando && p.possuiParcelas && p.parcelas.length > 0;

    const limparErro = (campo: string) =>
        setErros((atual) => {
            if (!(campo in atual)) return atual;
            const resto = { ...atual };
            delete resto[campo];
            return resto;
        });

    // Mudar o valor ou a data refaz a lista, como no mockup; antes só o número de parcelas refazia.
    const regerarParcelas = (novoValor: number, novaData: string) => {
        if (p.possuiParcelas && novoValor > 0 && novaData) {
            p.handleNumeroParcelasChange(p.numeroParcelas, String(novoValor), paraData(novaData));
        }
    };

    const setValor = (v: string) => {
        const limpo = soDinheiro(v);
        setValorTexto(limpo);
        limparErro("valor");
        regerarParcelas(lerValor(limpo), data);
    };

    const setData = (v: string) => {
        setDataTexto(v);
        limparErro("data");
        regerarParcelas(valorNumero, v);
    };

    const parcelas = {
        ativo: p.possuiParcelas,
        numero: p.numeroParcelas,
        lista: p.parcelas.map<ParcelaForm>((x) => ({
            numero: x.numero,
            valor: x.valor,
            data: dayjs(x.data).format("YYYY-MM-DD"),
        })),
        alternar() {
            if (!p.possuiParcelas && !podeParcelar) return;
            p.handleParcelasChange(!p.possuiParcelas, String(valorNumero), paraData(data));
        },
        definirNumero(n: string) {
            const limitado = Number(n) > MAX_PARCELAS ? String(MAX_PARCELAS) : n;
            p.handleNumeroParcelasChange(limitado, String(valorNumero), paraData(data));
        },
        atualizar(indice: number, campo: "valor" | "data", v: string) {
            p.atualizarParcela(indice, campo, campo === "data" ? paraData(v) : soDinheiro(v));
            limparErro("parcelas");
        },
    };

    function validar() {
        const novos: Record<string, string> = {};
        if (!(valorNumero > 0)) novos.valor = "Informe um valor maior que zero.";
        if (!descricao.trim()) novos.descricao = "Informe a descrição.";
        if (!categoria.trim()) novos.categoria = "Escolha uma categoria.";
        if (!data) novos.data = "Escolha a data.";
        if (comParcelas && p.parcelas.some((x) => !(lerValor(x.valor) > 0))) {
            novos.parcelas = "Cada parcela precisa de um valor maior que zero.";
        }
        setErros(novos);
        return Object.keys(novos).length === 0;
    }

    async function enviar(url: string, method: "POST" | "PATCH", corpo: object) {
        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(corpo),
        });
        // Erro do servidor em HTML (500 do Next) não tem JSON: é falha do servidor, não da rede.
        const json = (await res.json().catch(() => null)) as ApiResponse<unknown> | null;
        return res.ok && json !== null && !("error" in json);
    }

    function avisarFalha(semRede: boolean) {
        if (semRede) {
            avisoErro("Sem conexão com a internet", { descricao: `A ${tipo} não foi salva.` });
        } else {
            avisoErro(`Não deu para salvar a ${tipo}`, { descricao: "Nada foi salvo. Tente de novo." });
        }
    }

    async function salvar(): Promise<boolean> {
        if (enviandoRef.current) return false;
        if (!validar()) return false;

        enviandoRef.current = true;
        setEnviando(true);
        const base = {
            categoria,
            status,
            observacoes: observacoes.trim() || null,
            usuarioId: user?.id,
        };

        try {
            if (comParcelas) {
                const total = p.parcelas.length;
                const salvas = new Set<number>();
                let semRede = false;
                for (const parcela of p.parcelas) {
                    try {
                        const ok = await enviar(endpoint, "POST", {
                            ...base,
                            descricao: `${descricao.trim()} (${parcela.numero}/${total})`,
                            valor: lerValor(parcela.valor),
                            data: dayjs(parcela.data).format("YYYY-MM-DD"),
                        });
                        if (ok) salvas.add(parcela.numero);
                    } catch (err) {
                        console.error(err);
                        semRede = true;
                        break;
                    }
                }
                if (salvas.size === 0) {
                    avisarFalha(semRede);
                } else if (salvas.size < total) {
                    const faltantes = p.parcelas
                        .filter(({ numero }) => !salvas.has(numero))
                        .map(({ numero }) => `${numero}/${total}`);
                    avisoErro(`${salvas.size} de ${total} parcelas salvas`, {
                        descricao: faltantes.length === 1
                            ? `A parcela ${faltantes[0]} ficou de fora.`
                            : `Parcelas que ficaram de fora: ${faltantes.join(", ")}.`,
                    });
                } else {
                    avisoOk(total === 1 ? "1 parcela adicionada" : `${total} parcelas adicionadas`);
                }
                // Com alguma parcela gravada, fecha e recarrega: reenviar duplicaria as que já foram.
                if (salvas.size > 0) onSalvo();
                return salvas.size === total;
            }

            const ok = await enviar(
                editando ? `${endpoint}/${lancamento.id}` : endpoint,
                editando ? "PATCH" : "POST",
                { ...base, descricao: descricao.trim(), valor: valorNumero, data },
            );
            if (!ok) {
                avisarFalha(false);
                return false;
            }

            const nome = tipo === "receita" ? "Receita" : "Despesa";
            avisoOk(editando ? "Alterações salvas" : `${nome} adicionada`);
            onSalvo();
            return true;
        } catch (err) {
            console.error(err);
            avisarFalha(true);
            return false;
        } finally {
            enviandoRef.current = false;
            setEnviando(false);
        }
    }

    // false deixa a folha de exclusão aberta para tentar de novo; onSalvo só roda depois de excluir.
    async function excluir(): Promise<boolean> {
        if (!lancamento) return false;
        const { tipo: tipoExcluido, id } = lancamento;
        try {
            const resposta = await fetch(`${textosDoTipo(tipoExcluido).endpoint}/${id}`, { method: "DELETE" });
            if (!resposta.ok) throw new Error(`Delete request failed (${resposta.status})`);
        } catch {
            avisoErro(`Não deu para excluir a ${tipoExcluido}`, { descricao: "Ela continua na lista." });
            return false;
        }

        avisoOk(tipoExcluido === "receita" ? "Receita excluída" : "Despesa excluída");
        onSalvo();
        return true;
    }

    return {
        editando,
        valor,
        setValor,
        descricao,
        setDescricao: (v: string) => {
            setDescricao(v);
            limparErro("descricao");
        },
        categoria,
        setCategoria: (v: string) => {
            setCategoria(v);
            limparErro("categoria");
        },
        data,
        setData,
        status,
        setStatus,
        observacoes,
        setObservacoes,
        observacaoAberta,
        abrirObservacao: () => setObservacaoAberta(true),
        parcelas,
        podeParcelar,
        enviando,
        salvar,
        excluir,
        erros,
    };
}
