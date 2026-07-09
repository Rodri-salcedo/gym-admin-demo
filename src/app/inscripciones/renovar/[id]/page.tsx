"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";

interface InscripcionRef { id: number; fechaVencimiento: string; membresia: { nombre: string }; }
interface Cliente { id: number; nombreCompleto: string; codigoCliente: string; inscripciones: InscripcionRef[]; }
interface Membresia { id: number; nombre: string; precio: number; duracionDias: number; }

export default function RenovarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [membresias, setMembresias] = useState<Membresia[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const [clienteData, setClienteData] = useState<Cliente | null>(null);

  const [form, setForm] = useState({
    membresiaId: "",
    fechaInicio: new Date().toISOString().split("T")[0],
    descuento: "0",
    recargo: "0",
    observaciones: "",
  });

  const [selectedMembresia, setSelectedMembresia] = useState<Membresia | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/clientes").then((r) => r.json()),
      fetch("/api/membresias").then((r) => r.json()),
      fetch(`/api/clientes/${id}`).then((r) => r.json()),
    ]).then(([c, m, cl]) => {
      setClientes(c);
      setMembresias(m);
      setClienteData(cl);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const totalPagar = selectedMembresia
    ? selectedMembresia.precio - parseFloat(form.descuento || "0") + parseFloat(form.recargo || "0")
    : 0;

  const fechaVencimiento = selectedMembresia && form.fechaInicio
    ? (() => { const d = new Date(form.fechaInicio); d.setDate(d.getDate() + selectedMembresia.duracionDias); return d; })()
    : null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors({});
  };

  useEffect(() => {
    if (form.membresiaId) {
      const m = membresias.find((m) => m.id === parseInt(form.membresiaId));
      setSelectedMembresia(m || null);
    } else {
      setSelectedMembresia(null);
    }
  }, [form.membresiaId, membresias]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.membresiaId) { setErrors({ membresiaId: "Seleccione una membresía" }); return; }

    setSaving(true);
    try {
      const res = await fetch("/api/inscripciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clienteId: parseInt(id),
          membresiaId: parseInt(form.membresiaId),
          fechaInicio: form.fechaInicio,
          descuento: parseFloat(form.descuento || "0"),
          recargo: parseFloat(form.recargo || "0"),
          tipoMovimiento: "Renovacion",
          observaciones: form.observaciones,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setErrors({ submit: data.error || "Error al renovar" });
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push(`/clientes/${id}`), 1500);
    } catch {
      setErrors({ submit: "Error de conexión" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Cargando...</div>;

  const ultimaInscripcion = clienteData?.inscripciones?.[0];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/clientes/${id}`} className="text-gray-500 hover:text-gray-700">← Volver</Link>
        <h1 className="text-2xl font-bold text-[#1a1a2e]">Renovar Membresía</h1>
      </div>

      {clienteData && (
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Cliente: <span className="font-semibold text-[#1a1a2e]">{clienteData.codigoCliente} - {clienteData.nombreCompleto}</span></p>
          {ultimaInscripcion && (
            <p className="text-xs text-gray-400 mt-1">
              Última membresía: {ultimaInscripcion.membresia?.nombre} | Vence: {formatDate(ultimaInscripcion.fechaVencimiento)}
            </p>
          )}
        </div>
      )}

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">{errors.submit}</div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
          Renovación registrada exitosamente. Redirigiendo...
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Nueva Membresía</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Membresía *</label>
            <select name="membresiaId" value={form.membresiaId} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
              <option value="">Seleccionar membresía...</option>
              {membresias.map((m) => <option key={m.id} value={m.id}>{m.nombre} - {formatCurrency(m.precio)}</option>)}
            </select>
            {errors.membresiaId && <p className="text-red-500 text-xs mt-1">{errors.membresiaId}</p>}
          </div>

          {selectedMembresia && (
            <div className="bg-gray-50 rounded-md p-4 grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Precio Base:</span> <span className="font-semibold">{formatCurrency(selectedMembresia.precio)}</span></div>
              <div><span className="text-gray-500">Duración:</span> {selectedMembresia.duracionDias} días</div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Inicio</label>
              <input name="fechaInicio" type="date" value={form.fechaInicio} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Vencimiento</label>
              <input type="text" readOnly value={fechaVencimiento ? formatDate(fechaVencimiento) : "-"} className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descuento (Q)</label>
              <input name="descuento" type="number" step="0.01" min="0" value={form.descuento} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Recargo (Q)</label>
              <input name="recargo" type="number" step="0.01" min="0" value={form.recargo} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
            </div>
          </div>

          <div className="bg-gray-50 rounded-md p-4">
            <span className="text-gray-500 text-sm">Total a Pagar: </span>
            <span className="text-xl font-bold text-[#1a1a2e]">{formatCurrency(totalPagar)}</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
            <textarea name="observaciones" value={form.observaciones} onChange={handleChange} rows={2} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
        </div>

        <div className="flex gap-4">
          <button type="submit" disabled={saving || success} className="bg-[#f5c518] text-[#1a1a2e] px-6 py-2 rounded-md text-sm font-semibold hover:bg-yellow-400 transition-colors disabled:opacity-50">
            {saving ? "Guardando..." : "Renovar"}
          </button>
          <Link href={`/clientes/${id}`} className="bg-gray-200 text-gray-700 px-6 py-2 rounded-md text-sm font-semibold hover:bg-gray-300 transition-colors">
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
