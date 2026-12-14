import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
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
    it("should show the screen, with its own loading state, while the session loads", () => {
        render(<ProtectedRoute><p>Tela</p></ProtectedRoute>);

        expect(screen.getByText("Tela")).toBeInTheDocument();
        expect(push).not.toHaveBeenCalled();
    });

    it("should leave the screen out of the server HTML, which would carry the build date and the phone layout", () => {
        sessao.isLoading = false;
        sessao.isAuthenticated = true;

        expect(renderToString(<ProtectedRoute><p>Tela</p></ProtectedRoute>)).not.toContain("Tela");
    });

    it("should hide the screen and go to the login without a session", () => {
        sessao.isLoading = false;
        render(<ProtectedRoute><p>Tela</p></ProtectedRoute>);

        expect(screen.queryByText("Tela")).toBeNull();
        expect(push).toHaveBeenCalledWith("/login");
    });

    it("should show the screen once logged in", () => {
        sessao.isLoading = false;
        sessao.isAuthenticated = true;
        render(<ProtectedRoute><p>Tela</p></ProtectedRoute>);

        expect(screen.getByText("Tela")).toBeInTheDocument();
    });
});
