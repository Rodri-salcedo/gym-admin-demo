"use client";

import { useState, useEffect } from "react";
import StatusBadge from "@/components/StatusBadge";
import WhatsAppButton from "@/components/WhatsAppButton";
import { formatCurrency, formatDate, mensajeProximoVencer } from "@/lib/utils";

interface InscripcionRow {
  id: number;
  estadoMembresia: string;
  fechaVencimiento: string;
  saldoPendiente: number;
  cliente: { nombreCompleto: string; telefono: string; whatsapp: string };
  membresia: { nombre: string };
}

export default function ProximosAVencerPage() {
  const [inscripciones, setInscripciones] = useState<InscripcionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/inscripciones")
      .then((r) => r.json())
      .then((data) => {
        const filtradas = data.filter((i: InscripcionRow) => i.estadoMembresia === "Por vencer");
        setInscripciones(filtradas);
      })
      .catch(() => setInscripciones([]))
      .finally(() => setLoading(false));
  }, []);

  const getDiasRestantes = (fecha: string) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const venc = new Date(fecha);
    venc.setHours(0, 0, 0, 0);
    return Math.ceil((venc.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  };

  const conDeuda = inscripciones.filter((i) => i.saldoPendiente > 0);
  const sinDeuda = inscripciones.filter((i) => i.saldoPendiente <= 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1a1a2e]">Próximos a Vencer</h1>

      {loading ? (
        <div className="flex items-center justify-center h-40 text-gray-500">Cargando...</div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">
              Total: <span className="font-bold text-[#f97316]">{inscripciones.length} clientes</span>
            </p>
          </div>

          {sinDeuda.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6 space-y-4">
              <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Próximos a Vencer (al día)</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Membresía</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Vencimiento</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Días</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Teléfono</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {sinDeuda.map((i) => (
                      <tr key={i.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2">{i.cliente.nombreCompleto}</td>
                        <td className="px-4 py-2">{i.membresia.nombre}</td>
                        <td className="px-4 py-2">{formatDate(i.fechaVencimiento)}</td>
                        <td className="px-4 py-2"><StatusBadge status="Por vencer" type="membresia" /></td>
                        <td className="px-4 py-2">{i.cliente.telefono}</td>
                        <td className="px-4 py-2">
                          <WhatsAppButton
                            telefono={i.cliente.whatsapp || i.cliente.telefono}
                            mensaje={mensajeProximoVencer(i.cliente.nombreCompleto, new Date(i.fechaVencimiento), "Gym Admin")}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {conDeuda.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6 space-y-4">
              <h2 className="text-lg font-semibold text-[#f97316] border-b pb-2">Próximos a Vencer con Saldo Pendiente</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Membresía</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Vencimiento</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Saldo</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {conDeuda.map((i) => (
                      <tr key={i.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2">{i.cliente.nombreCompleto}</td>
                        <td className="px-4 py-2">{i.membresia.nombre}</td>
                        <td className="px-4 py-2">{formatDate(i.fechaVencimiento)}</td>
                        <td className="px-4 py-2 font-semibold text-[#ef4444]">{formatCurrency(i.saldoPendiente)}</td>
                        <td className="px-4 py-2">
                          <WhatsAppButton
                            telefono={i.cliente.whatsapp || i.cliente.telefono}
                            mensaje={mensajeProximoVencer(i.cliente.nombreCompleto, new Date(i.fechaVencimiento), "Gym Admin")}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {inscripciones.length === 0 && (
            <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
              No hay clientes próximos a vencer
            </div>
          )}
        </>
      )}
    </div>
  );
}
