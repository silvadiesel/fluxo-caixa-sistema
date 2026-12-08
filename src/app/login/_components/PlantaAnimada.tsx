import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

// --i é a ordem de cada caule e folha na animação (os atrasos ficam no globals.css).
const ordem = (i: number) => ({ "--i": i }) as CSSProperties;

const CAULES = [
    "M112 213 C110 172 122 132 132 98",
    "M106 213 C100 184 84 164 60 152",
    "M118 213 C120 194 140 184 160 178",
    "M108 202 C104 172 96 142 86 112",
    "M118 198 C128 172 150 152 168 130",
];

const FOLHAS = [
    { i: 2, cx: 70, cy: 77, r: 37, cor: "#ffe27a" },
    { i: 0, cx: 35, cy: 134, r: 33, cor: "#9fd43c" },
    { i: 4, cx: 186, cy: 109, r: 29, cor: "#ffe27a" },
    { i: 3, cx: 136, cy: 51, r: 46, cor: "#9fd43c" },
    { i: 5, cx: 186, cy: 173, r: 30, cor: "#9fd43c" },
    { i: 1, cx: 125, cy: 146, r: 26, cor: "#9fd43c" },
];

export function PlantaAnimada({ className }: { className?: string }) {
    const filtro = useId();
    return (
        <svg viewBox="0 0 230 300" aria-hidden data-testid="planta" className={cn("planta-animada block size-full", className)}>
            <defs>
                {/* Borda de tesoura (deslocamento) e grão de papel por cima. */}
                <filter id={filtro} x="-12%" y="-12%" width="124%" height="124%">
                    <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves={2} seed={3} result="w" />
                    <feDisplacementMap in="SourceGraphic" in2="w" scale={3.5} result="d" />
                    <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves={2} seed={8} result="g" />
                    <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .09 0" result="g2" />
                    <feComposite in="g2" in2="d" operator="in" result="g3" />
                    <feMerge>
                        <feMergeNode in="d" />
                        <feMergeNode in="g3" />
                    </feMerge>
                </filter>
            </defs>
            <g filter={`url(#${filtro})`}>
                <g>
                    {CAULES.map((d, i) => (
                        <path key={d} className="caule" style={ordem(i)} d={d} fill="none" stroke="#2b3648"
                            strokeWidth={8} strokeLinecap="round" strokeDasharray={140} />
                    ))}
                    {FOLHAS.map(({ i, cx, cy, r, cor }) => (
                        <circle key={i} className="folha" style={ordem(i)} cx={cx} cy={cy} r={r} fill={cor} />
                    ))}
                </g>
                <path className="vaso" d="M52 208 L176 208 L159 284 Q157 292 148 292 L80 292 Q71 292 69 284 Z" fill="#ff8f73" />
                {/* Desenhada depois do vaso para ficar na frente do canto dele. */}
                <circle className="folha" style={ordem(6)} cx={68} cy={188} r={27} fill="#ffe27a" />
            </g>
        </svg>
    );
}
