"use client";

import { useState, useEffect } from "react";
import KPICard from "@/components/KPICard";
import { formatCurrency } from "@/lib/utils";

interface DashboardData {
  clientesActivos: number;
  clientesVencidos: number;
  clientesPorVencer: number;
  ingresosDelDia: number;
  ingresosDelMes: number;
  cuentasPorCobrar: number;
  nuevasInscripciones: number;
  renovaciones: number;
  pagosDelDia: number;
  pagosDelMes: number;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const res = await fetch("/api/dashboard");
        if (!res.ok) throw new Error("Error al cargar dashboard");
        const json = await res.json();
        setData(json);
      } catch {
        setError("No se pudieron cargar los datos del dashboard");
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500 text-lg">Cargando dashboard...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500 text-lg">{error || "Sin datos"}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1a1a2e]">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Clientes Activos"
          value={data.clientesActivos}
          color="#22c55e"
        />
        <KPICard
          label="Clientes Vencidos"
          value={data.clientesVencidos}
          color="#ef4444"
        />
        <KPICard
          label="Clientes por Vencer"
          value={data.clientesPorVencer}
          color="#f97316"
        />
        <KPICard
          label="Ingresos del Día"
          value={formatCurrency(data.ingresosDelDia)}
          color="#f5c518"
        />
        <KPICard
          label="Ingresos del Mes"
          value={formatCurrency(data.ingresosDelMes)}
          color="#1a1a2e"
        />
        <KPICard
          label="Cuentas por Cobrar"
          value={formatCurrency(data.cuentasPorCobrar)}
          color="#f97316"
        />
        <KPICard
          label="Nuevas Inscripciones"
          value={data.nuevasInscripciones}
          color="#22c55e"
        />
        <KPICard
          label="Renovaciones"
          value={data.renovaciones}
          color="#f5c518"
        />
        <KPICard
          label="Pagos del Día"
          value={data.pagosDelDia}
          color="#1a1a2e"
        />
        <KPICard
          label="Pagos del Mes"
          value={data.pagosDelMes}
          color="#22c55e"
        />
      </div>
    </div>
  );
}
