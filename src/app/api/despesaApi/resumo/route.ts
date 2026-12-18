import type { NextRequest } from "next/server";
import { despesa } from "@/db/schema/despesa";
import { resumirLancamentos } from "@/lib/api/resumoLancamentos";
import { requireUser } from "@/lib/auth/guard";
import { ok, readQuery } from "@/lib/https";
import { resumoDespesasQuerySchema } from "@/lib/validator/despesaValidator";

export async function GET(req: NextRequest) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { data: q, error } = readQuery(req, resumoDespesasQuerySchema);
    if (error || !q) return error!;

    return ok(await resumirLancamentos(despesa, userId, q));
}
