"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { formatCurrency } from "@/lib/utils";

interface Membresia {
  id: number;
  nombre: string;
  duracionDias: number;
  precio: number;
  tipoMembresia: string;
  estado: string;
}

export default function MembresiasPage() {
  const [membresias, setMembresias] = useState<Membresia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/membresias")
      .then((r) => r.json())
      .then((d) => setMembresias(d))
      .catch(() => setMembresias([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">Membresías</h1>
        <Link
          href="/membresias/nueva"
          className="bg-[#f5c518] text-[#1a1a2e] px-4 py-2 rounded-md text-sm font-semibold hover:bg-yellow-400 transition-colors text-center"
        >
          Nueva Membresía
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
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duración</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Precio</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {membresias.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No hay membresías</td></tr>
              ) : (
                membresias.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-700">{m.nombre}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{m.duracionDias} días</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(m.precio)}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{m.tipoMembresia}</td>
                    <td className="px-4 py-3 text-sm"><StatusBadge status={m.estado} type="estado" /></td>
                    <td className="px-4 py-3 text-sm">
                      <Link href={`/membresias/${m.id}`} className="text-blue-600 hover:text-blue-800 font-medium">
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
