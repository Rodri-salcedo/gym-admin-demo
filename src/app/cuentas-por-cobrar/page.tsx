"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import WhatsAppButton from "@/components/WhatsAppButton";
import { formatCurrency, mensajePagoPendiente } from "@/lib/utils";

interface CuentaRow {
  id: number;
  clienteId: number;
  totalPagar: number;
  saldoPendiente: number;
  estadoPago: string;
  cliente: { nombreCompleto: string; telefono: string; whatsapp: string };
  membresia: { nombre: string };
}

export default function CuentasPorCobrarPage() {
  const [cuentas, setCuentas] = useState<CuentaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalGeneral, setTotalGeneral] = useState(0);

  useEffect(() => {
    fetch("/api/inscripciones")
      .then((r) => r.json())
      .then((data) => {
        const filtradas = data.filter((i: CuentaRow) => i.saldoPendiente > 0);
        setCuentas(filtradas);
        setTotalGeneral(filtradas.reduce((acc: number, c: CuentaRow) => acc + c.saldoPendiente, 0));
      })
      .catch(() => setCuentas([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#1a1a2e]">Cuentas por Cobrar</h1>
        <div className="bg-white rounded-lg shadow px-4 py-2">
          <span className="text-sm text-gray-500">Total: </span>
          <span className="text-lg font-bold text-[#f97316]">{formatCurrency(totalGeneral)}</span>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40 text-gray-500">Cargando...</div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Membresía</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pagado</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Saldo</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {cuentas.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No hay cuentas por cobrar</td></tr>
              ) : (
                cuentas.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-700">{c.cliente.nombreCompleto}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{c.membresia.nombre}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(c.totalPagar)}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(c.totalPagar - c.saldoPendiente)}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-[#ef4444]">{formatCurrency(c.saldoPendiente)}</td>
                    <td className="px-4 py-3 text-sm"><StatusBadge status={c.estadoPago} type="pago" /></td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/pagos/nuevo?clienteId=${c.clienteId}&inscripcionId=${c.id}`}
                          className="bg-[#22c55e] text-white px-3 py-1 rounded-md text-xs font-medium hover:bg-green-600 transition-colors"
                        >
                          Registrar Pago
                        </Link>
                        <WhatsAppButton
                          telefono={c.cliente.whatsapp || c.cliente.telefono}
                          mensaje={mensajePagoPendiente(c.cliente.nombreCompleto, c.saldoPendiente, "Gym Admin")}
                          label="WhatsApp"
                        />
                      </div>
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
