"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";

// Provisória até a tela nova (Task 3 de docs/superpowers/plans/2026-12-07-relatorios.md).
export default function RelatorioPage() {
  return (
    <ProtectedRoute>
      <header className="bg-card border-b border-border p-6">
        <h1 className="text-2xl font-bold text-foreground">Relatórios Financeiros</h1>
        <p className="text-muted-foreground">Demonstrativo de Resultado do Exercício (DRE)</p>
      </header>
      <main className="p-6">
        <p className="text-muted-foreground">Relatório em refatoração</p>
      </main>
    </ProtectedRoute>
  );
}
