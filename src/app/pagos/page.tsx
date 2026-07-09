"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatCurrency, formatDate } from "@/lib/utils";

interface PagoRow {
  id: number;
  fechaPago: string;
  montoPagado: number;
  metodoPago: string;
  numeroComprobante: string;
  cliente: { nombreCompleto: string; codigoCliente: string };
  inscripcion: { membresia: { nombre: string } };
}

function PagosContent() {
  const searchParams = useSearchParams();
  const [pagos, setPagos] = useState<PagoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [fechaInicio, setFechaInicio] = useState(searchParams.get("fechaInicio") || "");
  const [fechaFin, setFechaFin] = useState(searchParams.get("fechaFin") || "");

  const fetchPagos = async (fi?: string, ff?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (fi) params.set("fechaInicio", fi);
      if (ff) params.set("fechaFin", ff);
      const res = await fetch(`/api/pagos?${params.toString()}`);
      const json = await res.json();
      setPagos(json);
    } catch {
      setPagos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPagos(fechaInicio, fechaFin);
  }, []);

  const handleFilter = () => {
    fetchPagos(fechaInicio, fechaFin);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">Pagos</h1>
        <Link
          href="/pagos/nuevo"
          className="bg-[#f5c518] text-[#1a1a2e] px-4 py-2 rounded-md text-sm font-semibold hover:bg-yellow-400 transition-colors text-center"
        >
          Nuevo Pago
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow p-4 flex flex-col sm:flex-row gap-4 items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Fecha Inicio</label>
          <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Fecha Fin</label>
          <input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
        </div>
        <button onClick={handleFilter} className="bg-[#1a1a2e] text-white px-4 py-2 rounded-md text-sm hover:bg-gray-800 transition-colors">
          Filtrar
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40 text-gray-500">Cargando...</div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Monto</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Método</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Comprobante</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pagos.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No hay pagos registrados</td></tr>
              ) : (
                pagos.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-700">{p.cliente?.nombreCompleto}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{formatDate(p.fechaPago)}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-700">{formatCurrency(p.montoPagado)}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{p.metodoPago}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{p.numeroComprobante || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function PagosPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-40 text-gray-500">Cargando pagos...</div>}>
      <PagosContent />
    </Suspense>
  );
}
