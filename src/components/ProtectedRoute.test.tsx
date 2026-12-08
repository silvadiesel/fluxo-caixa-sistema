import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProtectedRoute } from "./ProtectedRoute";

const sessao = vi.hoisted(() => ({ isAuthenticated: false, isLoading: true }));
const push = vi.hoisted(() => vi.fn());

vi.mock("@/lib/hooks/useAuth", () => ({ useAuth: () => sessao }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

beforeEach(() => {
    sessao.isAuthenticated = false;
    sessao.isLoading = true;
    push.mockClear();
});

describe("ProtectedRoute", () => {
    it("should show the loading dots while the session loads", () => {
        render(<ProtectedRoute><p>Tela</p></ProtectedRoute>);

        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
        expect(screen.queryByText("Tela")).toBeNull();
    });

    it("should show the screen once logged in", () => {
        sessao.isLoading = false;
        sessao.isAuthenticated = true;
        render(<ProtectedRoute><p>Tela</p></ProtectedRoute>);

        expect(screen.getByText("Tela")).toBeInTheDocument();
    });
});
