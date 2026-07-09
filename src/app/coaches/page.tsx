"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { formatDate } from "@/lib/utils";

interface Coach {
  id: number;
  nombreCompleto: string;
  telefono: string;
  especialidad: string;
  estado: string;
  fechaIngreso: string;
}

export default function CoachesPage() {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/coaches")
      .then((r) => r.json())
      .then((d) => setCoaches(d))
      .catch(() => setCoaches([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">Coaches</h1>
        <Link
          href="/coaches/nuevo"
          className="bg-[#f5c518] text-[#1a1a2e] px-4 py-2 rounded-md text-sm font-semibold hover:bg-yellow-400 transition-colors text-center"
        >
          Nuevo Coach
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40 text-gray-500">Cargando...</div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teléfono</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Especialidad</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Ingreso</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {coaches.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No hay coaches registrados</td></tr>
              ) : (
                coaches.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-700 font-medium">{c.nombreCompleto}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{c.telefono || "-"}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{c.especialidad || "-"}</td>
                    <td className="px-4 py-3 text-sm"><StatusBadge status={c.estado} type="estado" /></td>
                    <td className="px-4 py-3 text-sm text-gray-700">{formatDate(c.fechaIngreso)}</td>
                    <td className="px-4 py-3 text-sm">
                      <Link href={`/coaches/${c.id}`} className="text-blue-600 hover:text-blue-800 font-medium">
                        Editar
                      </Link>
                    </td>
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
