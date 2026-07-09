"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import WhatsAppButton from "@/components/WhatsAppButton";
import { formatCurrency, formatDate, formatDateTime, getEdad, mensajeProximoVencer, mensajeVencido, mensajePagoPendiente, mensajeAgradecimientoPago } from "@/lib/utils";

interface Pago {
  id: number;
  fechaPago: string;
  montoPagado: number;
  metodoPago: string;
  numeroComprobante: string;
}

interface Inscripcion {
  id: number;
  fechaInicio: string;
  fechaVencimiento: string;
  membresia: { nombre: string };
  estadoMembresia: string;
  estadoPago: string;
  totalPagar: number;
  totalPagado: number;
  saldoPendiente: number;
  pagos: Pago[];
}

interface Cliente {
  id: number;
  codigoCliente: string;
  nombreCompleto: string;
  telefono: string;
  whatsapp: string;
  direccion: string;
  fechaNacimiento: string | null;
  dpi: string;
  correo: string;
  genero: string;
  fechaRegistro: string;
  estadoManual: string;
  observaciones: string;
  contactoEmergencia: string;
  telefonoEmergencia: string;
  coach?: { id: number; nombreCompleto: string } | null;
  inscripciones: Inscripcion[];
  asistencias: { id: number; fecha: string; horaEntrada: string; actividad?: { nombreActividad: string } | null }[];
}

export default function ClienteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchCliente() {
      try {
        const res = await fetch(`/api/clientes/${id}`);
        if (!res.ok) throw new Error("No encontrado");
        const json = await res.json();
        setCliente(json);
      } catch {
        setError("Cliente no encontrado");
      } finally {
        setLoading(false);
      }
    }
    fetchCliente();
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Cargando...</div>;
  if (error || !cliente) return <div className="flex items-center justify-center h-64 text-red-500">{error}</div>;

  const ultimaInscripcion = cliente.inscripciones?.[0];
  const nombreGimnasio = "Gym Admin";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/clientes" className="text-gray-500 hover:text-gray-700">← Volver</Link>
        <h1 className="text-2xl font-bold text-[#1a1a2e]">{cliente.nombreCompleto}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Información del Cliente</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Código:</span> <span className="font-mono">{cliente.codigoCliente}</span></div>
            <div><span className="text-gray-500">Estado:</span> <StatusBadge status={cliente.estadoManual} type="estado" /></div>
            <div><span className="text-gray-500">Teléfono:</span> {cliente.telefono || "-"}</div>
            <div><span className="text-gray-500">WhatsApp:</span> {cliente.whatsapp || "-"}</div>
            <div><span className="text-gray-500">Correo:</span> {cliente.correo || "-"}</div>
            <div><span className="text-gray-500">Género:</span> {cliente.genero || "-"}</div>
            <div><span className="text-gray-500">DPI:</span> {cliente.dpi || "-"}</div>
            <div><span className="text-gray-500">Dirección:</span> {cliente.direccion || "-"}</div>
            <div><span className="text-gray-500">Fecha de Registro:</span> {formatDate(cliente.fechaRegistro)}</div>
            <div><span className="text-gray-500">Coach:</span> {cliente.coach?.nombreCompleto || "-"}</div>
            <div><span className="text-gray-500">Contacto Emergencia:</span> {cliente.contactoEmergencia || "-"}</div>
            <div><span className="text-gray-500">Tel. Emergencia:</span> {cliente.telefonoEmergencia || "-"}</div>
          </div>
          {cliente.observaciones && (
            <div className="text-sm"><span className="text-gray-500">Observaciones:</span> {cliente.observaciones}</div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Resumen</h2>
          <div className="text-sm space-y-2">
            <div><span className="text-gray-500">Edad:</span> {cliente.fechaNacimiento ? `${getEdad(new Date(cliente.fechaNacimiento))} años` : "-"}</div>
            <div>
              <span className="text-gray-500">Estado Actual:</span>{" "}
              {ultimaInscripcion ? (
                <StatusBadge status={ultimaInscripcion.estadoMembresia} type="membresia" />
              ) : (
                <span className="text-gray-400">Sin inscripción</span>
              )}
            </div>
            <div>
              <span className="text-gray-500">Última Membresía:</span>{" "}
              {ultimaInscripcion ? ultimaInscripcion.membresia.nombre : "-"}
            </div>
            <div>
              <span className="text-gray-500">Estado Pago:</span>{" "}
              {ultimaInscripcion ? (
                <StatusBadge status={ultimaInscripcion.estadoPago} type="pago" />
              ) : (
                "-"
              )}
            </div>
            {ultimaInscripcion && (
              <div><span className="text-gray-500">Saldo Pendiente:</span> <span className="font-semibold text-[#ef4444]">{formatCurrency(ultimaInscripcion.saldoPendiente)}</span></div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              href={`/inscripciones/nueva?clienteId=${cliente.id}`}
              className="bg-[#1a1a2e] text-white px-3 py-1.5 rounded-md text-xs font-medium hover:bg-gray-800 transition-colors"
            >
              Inscribir
            </Link>
            <Link
              href={`/inscripciones/renovar/${cliente.id}`}
              className="bg-[#f5c518] text-[#1a1a2e] px-3 py-1.5 rounded-md text-xs font-medium hover:bg-yellow-400 transition-colors"
            >
              Renovar
            </Link>
            <Link
              href={`/pagos/nuevo?clienteId=${cliente.id}${ultimaInscripcion ? `&inscripcionId=${ultimaInscripcion.id}` : ""}`}
              className="bg-[#22c55e] text-white px-3 py-1.5 rounded-md text-xs font-medium hover:bg-green-600 transition-colors"
            >
              Nuevo Pago
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {ultimaInscripcion && (
              <>
                {ultimaInscripcion.estadoMembresia === "Por vencer" && (
                  <WhatsAppButton
                    telefono={cliente.whatsapp || cliente.telefono}
                    mensaje={mensajeProximoVencer(cliente.nombreCompleto, new Date(ultimaInscripcion.fechaVencimiento), nombreGimnasio)}
                    label="Próximo a vencer"
                  />
                )}
                {ultimaInscripcion.estadoMembresia === "Vencida" && (
                  <WhatsAppButton
                    telefono={cliente.whatsapp || cliente.telefono}
                    mensaje={mensajeVencido(cliente.nombreCompleto, new Date(ultimaInscripcion.fechaVencimiento), nombreGimnasio)}
                    label="Membresía vencida"
                  />
                )}
                {ultimaInscripcion.saldoPendiente > 0 && (
                  <WhatsAppButton
                    telefono={cliente.whatsapp || cliente.telefono}
                    mensaje={mensajePagoPendiente(cliente.nombreCompleto, ultimaInscripcion.saldoPendiente, nombreGimnasio)}
                    label="Pago pendiente"
                  />
                )}
                {ultimaInscripcion.estadoPago === "Pagado" && (
                  <WhatsAppButton
                    telefono={cliente.whatsapp || cliente.telefono}
                    mensaje={mensajeAgradecimientoPago(cliente.nombreCompleto, ultimaInscripcion.totalPagado, nombreGimnasio)}
                    label="Agradecer pago"
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Inscripciones</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Fecha Inicio</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Membresía</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Estado Membresía</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Estado Pago</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Saldo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {cliente.inscripciones.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-4 text-center text-gray-500">Sin inscripciones</td></tr>
              ) : (
                cliente.inscripciones.map((ins) => (
                  <tr key={ins.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2">{formatDate(ins.fechaInicio)}</td>
                    <td className="px-4 py-2">{ins.membresia.nombre}</td>
                    <td className="px-4 py-2"><StatusBadge status={ins.estadoMembresia} type="membresia" /></td>
                    <td className="px-4 py-2"><StatusBadge status={ins.estadoPago} type="pago" /></td>
                    <td className="px-4 py-2">{formatCurrency(ins.totalPagar)}</td>
                    <td className="px-4 py-2 font-semibold">{formatCurrency(ins.saldoPendiente)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Pagos</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Monto</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Método</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Comprobante</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {cliente.inscripciones.flatMap((i) => i.pagos).length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-4 text-center text-gray-500">Sin pagos registrados</td></tr>
              ) : (
                cliente.inscripciones.flatMap((i) => i.pagos).sort((a, b) => new Date(b.fechaPago).getTime() - new Date(a.fechaPago).getTime()).map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2">{formatDateTime(p.fechaPago)}</td>
                    <td className="px-4 py-2 font-semibold">{formatCurrency(p.montoPagado)}</td>
                    <td className="px-4 py-2">{p.metodoPago}</td>
                    <td className="px-4 py-2">{p.numeroComprobante || "-"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Asistencia</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actividad</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Hora</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {cliente.asistencias.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-4 text-center text-gray-500">Sin asistencias</td></tr>
              ) : (
                cliente.asistencias.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2">{formatDate(a.fecha)}</td>
                    <td className="px-4 py-2">{a.actividad?.nombreActividad || "-"}</td>
                    <td className="px-4 py-2">{a.horaEntrada}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
