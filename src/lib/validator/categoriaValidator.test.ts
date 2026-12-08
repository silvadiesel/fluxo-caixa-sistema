import { describe, expect, it } from "vitest";
import { listCategoriasQuerySchema } from "./categoriaValidator";

describe("listCategoriasQuerySchema", () => {
    it("should read the flags as false when they are missing or 'false'", () => {
        expect(listCategoriasQuerySchema.parse({ usuarioId: "1" })).toMatchObject({ incluirInativas: false, incluirUso: false });
        expect(listCategoriasQuerySchema.parse({ usuarioId: "1", incluirInativas: "false", incluirUso: "false" }))
            .toMatchObject({ incluirInativas: false, incluirUso: false });
    });

    it("should read the flags as true when they are 'true'", () => {
        expect(listCategoriasQuerySchema.parse({ usuarioId: "1", incluirInativas: "true", incluirUso: "true" }))
            .toMatchObject({ incluirInativas: true, incluirUso: true });
    });
});
