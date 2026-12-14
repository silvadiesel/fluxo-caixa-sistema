import type { NextRequest } from "next/server";
import { buscarDicas } from "@/lib/api/dicasLancamentos";
import { requireUser } from "@/lib/auth/guard";
import { ok, readQuery } from "@/lib/https";
import { dicasQuerySchema } from "@/lib/validator/lancamentoListaValidator";

export async function GET(req: NextRequest) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { data: q, error } = readQuery(req, dicasQuerySchema);
    if (error || !q) return error!;

    return ok(await buscarDicas("despesa", userId, q.hoje));
}
