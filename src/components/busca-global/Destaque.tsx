import { partirNoTermo } from "@/lib/utils/lancamento";

export function Destaque({ texto, termo }: { texto: string; termo: string }) {
    const partes = partirNoTermo(texto, termo);
    if (!partes) return <>{texto}</>;
    const [antes, achado, depois] = partes;
    return (
        <>
            {antes}
            <mark className="rounded-[4px] bg-destaque px-0.5 text-inherit">{achado}</mark>
            {depois}
        </>
    );
}
