"use client";

import { useState, useEffect } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";

type TabKey = "diarios" | "mensuales" | "metodo" | "membresia" | "asistencia";

const TABS: { key: TabKey; label: string }[] = [
  { key: "diarios", label: "Ingresos Diarios" },
  { key: "mensuales", label: "Ingresos Mensuales" },
  { key: "metodo", label: "Por Método de Pago" },
  { key: "membresia", label: "Por Membresía" },
  { key: "asistencia", label: "Asistencia" },
];

interface DiarioRow { fecha: string; total: number; }
interface MetodoRow { metodo: string; total: number; count: number; }
interface MembresiaRow { membresia: string; total: number; count: number; }
interface AsistenciaRow { fecha: string; count: number; }

export default function ReportesPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("diarios");
  const [loading, setLoading] = useState(false);

  const [diarios, setDiarios] = useState<DiarioRow[]>([]);
  const [mensuales, setMensuales] = useState<{ mes: string; total: number }[]>([]);
  const [metodos, setMetodos] = useState<MetodoRow[]>([]);
  const [membresias, setMembresias] = useState<MembresiaRow[]>([]);
  const [asistencia, setAsistencia] = useState<AsistenciaRow[]>([]);

  const fetchReport = async (tipo: TabKey) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reportes?tipo=${tipo}`);
      if (res.ok) {
        const data = await res.json();
        switch (tipo) {
          case "diarios": setDiarios(data.diarios || data || []); setMensuales(data.mensuales || []); break;
          case "mensuales": setMensuales(data.mensuales || data || []); break;
          case "metodo": setMetodos(data.metodos || data || []); break;
          case "membresia": setMembresias(data.membresias || data || []); break;
          case "asistencia": setAsistencia(data.asistencia || data || []); break;
        }
      }
    } catch {
      // API might not exist yet
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport(activeTab);
  }, [activeTab]);

  const maxVal = (arr: number[]) => Math.max(...arr, 1);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1a1a2e]">Reportes</h1>

      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-[#1a1a2e] text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40 text-gray-500">Cargando reporte...</div>
      ) : (
        <div className="bg-white rounded-lg shadow p-6">
          {activeTab === "diarios" && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-[#1a1a2e]">Ingresos Diarios (últimos 30 días)</h2>
              {diarios.length === 0 ? (
                <p className="text-gray-500 text-sm">No hay datos disponibles</p>
              ) : (
                <div className="space-y-2">
                  {diarios.map((d) => {
                    const max = maxVal(diarios.map((x) => x.total));
                    const pct = (d.total / max) * 100;
                    return (
                      <div key={d.fecha} className="flex items-center gap-4 text-sm">
                        <span className="w-24 text-gray-600">{formatDate(d.fecha)}</span>
                        <div className="flex-1 bg-gray-100 rounded-md h-5 overflow-hidden">
                          <div className="h-full bg-[#f5c518] rounded-md" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-28 text-right font-semibold">{formatCurrency(d.total)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "mensuales" && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-[#1a1a2e]">Ingresos Mensuales</h2>
              {mensuales.length === 0 ? (
                <p className="text-gray-500 text-sm">No hay datos disponibles</p>
              ) : (
                <div className="space-y-2">
                  {mensuales.map((m) => {
                    const max = maxVal(mensuales.map((x) => x.total));
                    const pct = (m.total / max) * 100;
                    return (
                      <div key={m.mes} className="flex items-center gap-4 text-sm">
                        <span className="w-24 text-gray-600">{m.mes}</span>
                        <div className="flex-1 bg-gray-100 rounded-md h-5 overflow-hidden">
                          <div className="h-full bg-[#1a1a2e] rounded-md" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-28 text-right font-semibold">{formatCurrency(m.total)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "metodo" && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-[#1a1a2e]">Ingresos por Método de Pago</h2>
              {metodos.length === 0 ? (
                <p className="text-gray-500 text-sm">No hay datos disponibles</p>
              ) : (
                <div className="space-y-3">
                  {metodos.map((m) => {
                    const max = maxVal(metodos.map((x) => x.total));
                    const pct = (m.total / max) * 100;
                    return (
                      <div key={m.metodo} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium text-gray-700">{m.metodo}</span>
                          <span className="text-gray-500">{m.count} pagos</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex-1 bg-gray-100 rounded-md h-5 overflow-hidden">
                            <div className="h-full bg-[#22c55e] rounded-md" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="w-28 text-right font-semibold text-sm">{formatCurrency(m.total)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "membresia" && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-[#1a1a2e]">Ingresos por Membresía</h2>
              {membresias.length === 0 ? (
                <p className="text-gray-500 text-sm">No hay datos disponibles</p>
              ) : (
                <div className="space-y-3">
                  {membresias.map((m) => {
                    const max = maxVal(membresias.map((x) => x.total));
                    const pct = (m.total / max) * 100;
                    return (
                      <div key={m.membresia} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium text-gray-700">{m.membresia}</span>
                          <span className="text-gray-500">{m.count} inscripciones</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex-1 bg-gray-100 rounded-md h-5 overflow-hidden">
                            <div className="h-full bg-[#f5c518] rounded-md" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="w-28 text-right font-semibold text-sm">{formatCurrency(m.total)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "asistencia" && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-[#1a1a2e]">Reporte de Asistencia</h2>
              {asistencia.length === 0 ? (
                <p className="text-gray-500 text-sm">No hay datos disponibles</p>
              ) : (
                <div className="space-y-2">
                  {asistencia.map((a) => {
                    const max = maxVal(asistencia.map((x) => x.count));
                    const pct = (a.count / max) * 100;
                    return (
                      <div key={a.fecha} className="flex items-center gap-4 text-sm">
                        <span className="w-24 text-gray-600">{formatDate(a.fecha)}</span>
                        <div className="flex-1 bg-gray-100 rounded-md h-5 overflow-hidden">
                          <div className="h-full bg-[#22c55e] rounded-md" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-16 text-right font-semibold">{a.count}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
