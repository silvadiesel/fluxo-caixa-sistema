const atrasos = ["", "[animation-delay:150ms]", "[animation-delay:300ms]"];

export function LoadingDots() {
    return (
        <span role="status" className="inline-flex items-center gap-1 align-middle">
            <span className="sr-only">Carregando</span>
            {atrasos.map((atraso) => (
                <span key={atraso} aria-hidden className={`size-1.5 animate-pulse rounded-full bg-current opacity-60 ${atraso}`} />
            ))}
        </span>
    );
}
