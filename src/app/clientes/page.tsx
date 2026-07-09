"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import SearchInput from "@/components/SearchInput";
import StatusBadge from "@/components/StatusBadge";

interface ClienteRow {
  id: number;
  codigoCliente: string;
  nombreCompleto: string;
  telefono: string;
  inscripciones: { estadoMembresia: string }[];
  coach?: { nombreCompleto: string } | null;
}

function ClientesContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";

  const [clientes, setClientes] = useState<ClienteRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchClientes = useCallback(async (query: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/clientes?q=${encodeURIComponent(query)}`);
      const json = await res.json();
      setClientes(json);
    } catch {
      setClientes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClientes(q);
  }, [q, fetchClientes]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">Clientes</h1>
        <Link
          href="/clientes/nuevo"
          className="bg-[#f5c518] text-[#1a1a2e] px-4 py-2 rounded-md text-sm font-semibold hover:bg-yellow-400 transition-colors text-center"
        >
          Nuevo Cliente
        </Link>
      </div>

      <SearchInput placeholder="Buscar por nombre, código, teléfono..." />

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="text-gray-500">Cargando clientes...</div>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Código</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teléfono</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Membresía</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Coach</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {clientes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    No hay clientes registrados
                  </td>
                </tr>
              ) : (
                clientes.map((c) => {
                  const ultimaInscripcion = c.inscripciones?.[0];
                  return (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-700 font-mono">{c.codigoCliente}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{c.nombreCompleto}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{c.telefono || "-"}</td>
                      <td className="px-4 py-3 text-sm">
                        {ultimaInscripcion ? (
                          <StatusBadge status={ultimaInscripcion.estadoMembresia} type="membresia" />
                        ) : (
                          <span className="text-gray-400 text-xs">Sin inscripción</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{c.coach?.nombreCompleto || "-"}</td>
                      <td className="px-4 py-3 text-sm">
                        <Link href={`/clientes/${c.id}`} className="text-blue-600 hover:text-blue-800 font-medium">
                          Ver
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function ClientesPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-40 text-gray-500">Cargando clientes...</div>}>
      <ClientesContent />
    </Suspense>
  );
}
