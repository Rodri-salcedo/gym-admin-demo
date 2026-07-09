"use client";

import { useState, useEffect } from "react";
import StatusBadge from "@/components/StatusBadge";
import { calcularEstadoMembresia, formatDateTime } from "@/lib/utils";

interface Cliente { id: number; nombreCompleto: string; codigoCliente: string; }
interface Actividad { id: number; nombreActividad: string; }
interface Inscripcion { fechaVencimiento: string; saldoPendiente: number; }
interface ClienteConInscripciones extends Cliente { inscripciones: Inscripcion[]; }

interface AsistenciaRow {
  id: number;
  fecha: string;
  horaEntrada: string;
  estadoMembresiaIngreso: string;
  cliente: { nombreCompleto: string; codigoCliente: string };
  actividad?: { nombreActividad: string } | null;
}

export default function AsistenciaPage() {
  const [clientes, setClientes] = useState<ClienteConInscripciones[]>([]);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [asistencias, setAsistencias] = useState<AsistenciaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    clienteId: "",
    actividadId: "",
    horaEntrada: new Date().toTimeString().slice(0, 5),
    observaciones: "",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/clientes").then((r) => r.json()),
      fetch("/api/actividades").then((r) => r.json()),
      fetch(`/api/asistencia?fecha=${new Date().toISOString().split("T")[0]}`).then((r) => r.json()).catch(() => []),
    ]).then(([c, a, asist]) => {
      setClientes(c);
      setActividades(a);
      setAsistencias(Array.isArray(asist) ? asist : []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clienteId) {
      setErrors({ clienteId: "Seleccione un cliente" });
      return;
    }

    const cliente = clientes.find((c) => c.id === parseInt(form.clienteId));
    if (cliente) {
      const inscripcionActiva = cliente.inscripciones?.find((i) => {
        const estado = calcularEstadoMembresia(new Date(i.fechaVencimiento), i.saldoPendiente);
        return estado === "Activa";
      });

      if (!inscripcionActiva) {
        setErrors({ clienteId: "El cliente no tiene una membresía activa" });
        return;
      }
    }

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        clienteId: parseInt(form.clienteId),
        fecha: new Date().toISOString(),
        horaEntrada: form.horaEntrada,
        observaciones: form.observaciones,
      };
      if (form.actividadId) payload.actividadId = parseInt(form.actividadId);

      const res = await fetch("/api/asistencia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        setErrors({ submit: data.error || "Error al registrar asistencia" });
        return;
      }

      const nueva = await res.json();
      setAsistencias((prev) => [nueva, ...prev]);
      setForm((prev) => ({ ...prev, clienteId: "", actividadId: "", observaciones: "" }));
    } catch {
      setErrors({ submit: "Error de conexión" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Cargando...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1a1a2e]">Asistencia</h1>

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Registrar Asistencia</h2>

        {errors.submit && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">{errors.submit}</div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cliente *</label>
            <select name="clienteId" value={form.clienteId} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
              <option value="">Seleccionar...</option>
              {clientes.map((c) => <option key={c.id} value={c.id}>{c.codigoCliente} - {c.nombreCompleto}</option>)}
            </select>
            {errors.clienteId && <p className="text-red-500 text-xs mt-1">{errors.clienteId}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Actividad (opcional)</label>
            <select name="actividadId" value={form.actividadId} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
              <option value="">General</option>
              {actividades.map((a) => <option key={a.id} value={a.id}>{a.nombreActividad}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hora Entrada</label>
            <input name="horaEntrada" type="time" value={form.horaEntrada} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={saving} className="w-full bg-[#22c55e] text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-green-600 transition-colors disabled:opacity-50">
              {saving ? "Registrando..." : "Registrar"}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Asistencias de Hoy</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Hora</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actividad</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Estado Membresía</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {asistencias.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-4 text-center text-gray-500">No hay asistencias hoy</td></tr>
              ) : (
                asistencias.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2">{a.cliente.nombreCompleto}</td>
                    <td className="px-4 py-2">{a.horaEntrada}</td>
                    <td className="px-4 py-2">{a.actividad?.nombreActividad || "General"}</td>
                    <td className="px-4 py-2"><StatusBadge status={a.estadoMembresiaIngreso || "Desconocido"} type="membresia" /></td>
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
