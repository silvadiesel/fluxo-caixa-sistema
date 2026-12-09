"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const FRASES = [
  "Somando o que entrou e o que saiu",
  "Conferindo os centavos",
  "Quase lá, montando o DRE",
];

type CarregandoRelatorioProps = {
  animacao: "barras" | "bolinhas";
  className?: string;
};

export function CarregandoRelatorio({
  animacao,
  className,
}: CarregandoRelatorioProps) {
  const [frase, setFrase] = useState(0);

  useEffect(() => {
    // Com movimento reduzido a frase fica fixa, como a animação.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const intervalo = window.setInterval(
      () => setFrase((atual) => (atual + 1) % FRASES.length),
      2000,
    );
    return () => window.clearInterval(intervalo);
  }, []);

  const barras = animacao === "barras";
  const pecas = barras ? 6 : 7;
  return (
    <div className={cn("grid min-h-75 flex-1 place-items-center", className)}>
      <div className="w-full max-w-115 text-center">
        <div
          aria-hidden
          className={cn(
            "flex h-27.5 justify-center",
            barras ? "items-end gap-2.25" : "items-end gap-2.75 pb-2.5",
          )}
        >
          {Array.from({ length: pecas }, (_, i) => (
            <span
              key={i}
              style={{
                animationDelay: `${(i * (barras ? 0.15 : 0.12)).toFixed(2)}s`,
              }}
              className={cn(
                "block motion-reduce:animate-none",
                i % 2 === 0 ? "bg-lima-forte" : "bg-coral-forte",
                barras
                  ? "h-[22%] w-6 animate-barra-relatorio rounded-t-[9px] rounded-b-sm motion-reduce:h-3/5"
                  : "size-5 animate-bolinha-relatorio rounded-full",
              )}
            />
          ))}
        </div>
        <h2 className="mt-4 mb-1 font-titulo text-2xl font-extrabold tracking-[-0.02em]">
          Fazendo as contas…
        </h2>
        <p aria-live="polite" className="text-sm font-semibold text-[#55607a]">
          {FRASES[frase]}
        </p>
      </div>
    </div>
  );
}
