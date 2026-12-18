import type { NextRequest } from "next/server";
import { receita } from "@/db/schema/receita";
import { resumirLancamentos } from "@/lib/api/resumoLancamentos";
import { requireUser } from "@/lib/auth/guard";
import { ok, readQuery } from "@/lib/https";
import { resumoReceitasQuerySchema } from "@/lib/validator/receitaValidator";

export async function GET(req: NextRequest) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { data: q, error } = readQuery(req, resumoReceitasQuerySchema);
    if (error || !q) return error!;

    return ok(await resumirLancamentos(receita, userId, q));
}
