"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";

interface Actividad {
  id: number;
  nombreActividad: string;
  dias: string;
  horaInicio: string;
  horaFinalizacion: string;
  cupoMaximo: number;
  estado: string;
  coach?: { nombreCompleto: string } | null;
}

export default function ActividadesPage() {
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/actividades")
      .then((r) => r.json())
      .then((d) => setActividades(d))
      .catch(() => setActividades([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">Actividades</h1>
        <Link
          href="/actividades/nueva"
          className="bg-[#f5c518] text-[#1a1a2e] px-4 py-2 rounded-md text-sm font-semibold hover:bg-yellow-400 transition-colors text-center"
        >
          Nueva Actividad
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
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Coach</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Días</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hora</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cupo</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {actividades.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No hay actividades</td></tr>
              ) : (
                actividades.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-700">{a.nombreActividad}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{a.coach?.nombreCompleto || "-"}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{a.dias || "-"}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{a.horaInicio} - {a.horaFinalizacion}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{a.cupoMaximo}</td>
                    <td className="px-4 py-3 text-sm"><StatusBadge status={a.estado} type="estado" /></td>
                    <td className="px-4 py-3 text-sm">
                      <Link href={`/actividades/${a.id}`} className="text-blue-600 hover:text-blue-800 font-medium">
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
