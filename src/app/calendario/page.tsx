"use client";

import FullCalendarComponent from "@/components/calendar";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertTriangle, Clock, TrendingUp, Wallet } from "lucide-react";
import { formatDateBR } from "@/lib/utils/dateUtils";
import { useCalendario } from "./useCalendario";

export default function CalendarioPage() {
  const {
    user,
    filtroStatus,
    page,
    loading,
    error,
    refreshData,
    dadosPaginados,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    totalVencidas,
    totalProximas,
    totalDespesasMes,
    getStatusColor,
    getStatusIcon,
    handleStatusChange,
    handlePreviousPage,
    handleNextPage,
  } = useCalendario();

  const renderStatusIcon = (iconName: string) => {
    switch (iconName) {
      case "AlertTriangle":
        return <AlertTriangle className="h-4 w-4" />;
      case "TrendingUp":
        return <TrendingUp className="h-4 w-4" />;
      case "Clock":
        return <Clock className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <ProtectedRoute>
      <header className="bg-card border-b border-border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Calendário de Vencimentos
            </h1>
            <p className="text-muted-foreground">
              Acompanhe as despesas e receitas pendentes
            </p>
          </div>
        </div>
      </header>

      <main className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-red-50 border-red-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-800">
                Despesas Vencidas
              </CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-900">
                R${" "}
                {totalVencidas.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </div>
              <p className="text-xs text-red-600 mt-1">
                Requer atenção imediata
              </p>
            </CardContent>
          </Card>

          <Card className="bg-orange-50 border-orange-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-orange-800">
                Próximas (7 dias)
              </CardTitle>
              <Clock className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-900">
                R${" "}
                {totalProximas.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </div>
              <p className="text-xs text-orange-600 mt-1">Vencimento próximo</p>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-800">
                Total de Despesas do Mês
              </CardTitle>
              <Wallet className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">
                R${" "}
                {totalDespesasMes.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </div>
              <p className="text-xs text-blue-600 mt-1">
                Despesas do mês atual
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-4">
          <Card className="hidden md:flex">
            <CardContent className="flex justify-center w-full">
              {user?.id && <FullCalendarComponent usuarioId={user.id} />}
            </CardContent>
          </Card>

          <div className="md:w-2/3 w-full  flex flex-col gap-3">
            <Card>
              <CardHeader>
                <CardTitle>Filtros de Despesas Pendentes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Status
                  </label>
                  <Select
                    value={filtroStatus}
                    onValueChange={handleStatusChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent position="popper" align="start">
                      <SelectItem value="todas">Todas Pendentes</SelectItem>
                      <SelectItem value="vencidas">Vencidas</SelectItem>
                      <SelectItem value="proximas">
                        Próximas (7 dias)
                      </SelectItem>
                      <SelectItem value="futuras">
                        Futuras (+ de 7 dias)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Despesas Pendentes</CardTitle>
                <CardDescription>
                  {loading
                    ? "Carregando despesas pendentes..."
                    : `${totalItems} despesa(s) pendente(s) encontrada(s) - Página ${page} de ${totalPages}`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
                    <p className="text-red-800 text-sm">{error}</p>
                    <button
                      onClick={refreshData}
                      className="mt-2 bg-red-100 hover:bg-red-200 text-red-800 px-3 py-1 rounded text-sm"
                    >
                      Tentar novamente
                    </button>
                  </div>
                )}
                <div className="space-y-3">
                  {dadosPaginados.map((item) => (
                    <div
                      key={`${item.tipo}-${item.id}`}
                      className="flex md:flex-row flex-col gap-2 md:gap-0 md:items-center md:justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`p-2 rounded-full md:flex hidden ${getStatusColor(
                            item.status,
                            item.diasRestantes,
                            item.tipo
                          )}`}
                        >
                          {renderStatusIcon(
                            getStatusIcon(
                              item.status,
                              item.diasRestantes,
                              item.tipo
                            )
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-foreground text-sm">
                            {item.descricao}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {item.categoria}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatDateBR(item.dataVencimento)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="md:text-right flex md:flex-col items-center md:items-end gap-2">
                        <p className="font-semibold text-sm text-red-600">
                          R${" "}
                          {item.valor.toLocaleString("pt-BR", {
                            minimumFractionDigits: 2,
                          })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.diasRestantes > 0
                            ? `${item.diasRestantes} dias`
                            : item.diasRestantes === 0
                            ? "Hoje"
                            : `${Math.abs(item.diasRestantes)} dias atraso`}
                        </p>
                      </div>
                    </div>
                  ))}

                  {dadosPaginados.length === 0 && !loading && (
                    <div className="text-center py-8 text-muted-foreground">
                      Nenhum item encontrado para os filtros selecionados.
                    </div>
                  )}
                </div>

                {/* Controles de Paginação */}
                {totalPages > 1 && (
                  <div className="mt-6 flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      Mostrando {startIndex + 1} a{" "}
                      {Math.min(endIndex, totalItems)} de {totalItems} itens
                    </p>
                    <div className="space-x-2">
                      <Button
                        variant="outline"
                        disabled={loading || page <= 1}
                        onClick={handlePreviousPage}
                        size="sm"
                      >
                        Anterior
                      </Button>
                      <Button
                        variant="outline"
                        disabled={loading || page >= totalPages}
                        onClick={handleNextPage}
                        size="sm"
                      >
                        Próxima
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </ProtectedRoute>
  );
}
