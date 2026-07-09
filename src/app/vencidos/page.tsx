"use client";

import { useState, useEffect } from "react";
import StatusBadge from "@/components/StatusBadge";
import WhatsAppButton from "@/components/WhatsAppButton";
import { formatCurrency, formatDate, mensajeVencido } from "@/lib/utils";

interface InscripcionRow {
  id: number;
  estadoMembresia: string;
  fechaVencimiento: string;
  saldoPendiente: number;
  cliente: { nombreCompleto: string; telefono: string; whatsapp: string };
  membresia: { nombre: string };
}

export default function VencidosPage() {
  const [inscripciones, setInscripciones] = useState<InscripcionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/inscripciones")
      .then((r) => r.json())
      .then((data) => {
        const filtradas = data.filter((i: InscripcionRow) => i.estadoMembresia === "Vencida");
        setInscripciones(filtradas);
      })
      .catch(() => setInscripciones([]))
      .finally(() => setLoading(false));
  }, []);

  const getDiasVencido = (fecha: string) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const venc = new Date(fecha);
    venc.setHours(0, 0, 0, 0);
    return Math.floor((hoy.getTime() - venc.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1a1a2e]">Membresías Vencidas</h1>

      {loading ? (
        <div className="flex items-center justify-center h-40 text-gray-500">Cargando...</div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">
              Total: <span className="font-bold text-[#ef4444]">{inscripciones.length} clientes</span>
            </p>
          </div>

          <div className="overflow-x-auto bg-white rounded-lg shadow">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Membresía</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vencimiento</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Días Vencido</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Saldo</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teléfono</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {inscripciones.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No hay membresías vencidas</td></tr>
                ) : (
                  inscripciones.map((i) => (
                    <tr key={i.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-700">{i.cliente.nombreCompleto}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{i.membresia.nombre}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{formatDate(i.fechaVencimiento)}</td>
                      <td className="px-4 py-3 text-sm"><StatusBadge status="Vencida" type="membresia" /></td>
                      <td className="px-4 py-3 text-sm font-semibold text-[#ef4444]">{formatCurrency(i.saldoPendiente)}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{i.cliente.telefono}</td>
                      <td className="px-4 py-3 text-sm">
                        <WhatsAppButton
                          telefono={i.cliente.whatsapp || i.cliente.telefono}
                          mensaje={mensajeVencido(i.cliente.nombreCompleto, new Date(i.fechaVencimiento), "Gym Admin")}
                          label="Recordatorio"
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
