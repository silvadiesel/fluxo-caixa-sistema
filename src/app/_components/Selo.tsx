import { cn } from "@/lib/utils";

export type Tom = "bom" | "ruim" | "neutro";

export type SeloInfo = { texto: string; tom: Tom };

export function Selo({ texto, tom }: SeloInfo) {
    return (
        <span
            className={cn(
                "inline-block rounded-full px-2 py-0.75 text-[11.5px] font-extrabold whitespace-nowrap tabular-nums",
                tom === "bom" && "bg-lima text-[#3f6212]",
                tom === "ruim" && "bg-coral text-[#9a3412]",
                tom === "neutro" && "bg-background text-muted-foreground",
            )}
        >
            {texto}
        </span>
    );
}
