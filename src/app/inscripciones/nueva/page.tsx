"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";
import { TIPOS_MOVIMIENTO } from "@/lib/constants";

interface Cliente { id: number; nombreCompleto: string; codigoCliente: string; }
interface Membresia { id: number; nombre: string; precio: number; duracionDias: number; }

function InscripcionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preClienteId = searchParams.get("clienteId") || "";
  const preTipo = searchParams.get("tipo") || "Inscripcion";

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [membresias, setMembresias] = useState<Membresia[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    clienteId: preClienteId,
    membresiaId: "",
    fechaInicio: new Date().toISOString().split("T")[0],
    descuento: "0",
    recargo: "0",
    tipoMovimiento: preTipo,
    observaciones: "",
  });

  const [selectedMembresia, setSelectedMembresia] = useState<Membresia | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/clientes").then((r) => r.json()),
      fetch("/api/membresias").then((r) => r.json()),
    ]).then(([c, m]) => {
      setClientes(c);
      setMembresias(m);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const totalPagar = selectedMembresia
    ? selectedMembresia.precio - parseFloat(form.descuento || "0") + parseFloat(form.recargo || "0")
    : 0;

  const fechaVencimiento = selectedMembresia && form.fechaInicio
    ? (() => {
        const d = new Date(form.fechaInicio);
        d.setDate(d.getDate() + selectedMembresia.duracionDias);
        return d;
      })()
    : null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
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
    if (!form.clienteId) { setErrors({ clienteId: "Seleccione un cliente" }); return; }
    if (!form.membresiaId) { setErrors({ membresiaId: "Seleccione una membresía" }); return; }

    setSaving(true);
    try {
      const res = await fetch("/api/inscripciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clienteId: parseInt(form.clienteId),
          membresiaId: parseInt(form.membresiaId),
          fechaInicio: form.fechaInicio,
          descuento: parseFloat(form.descuento || "0"),
          recargo: parseFloat(form.recargo || "0"),
          tipoMovimiento: form.tipoMovimiento,
          observaciones: form.observaciones,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setErrors({ submit: data.error || "Error al crear inscripción" });
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push("/clientes"), 1500);
    } catch {
      setErrors({ submit: "Error de conexión" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Cargando...</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/clientes" className="text-gray-500 hover:text-gray-700">← Volver</Link>
        <h1 className="text-2xl font-bold text-[#1a1a2e]">Nueva Inscripción</h1>
      </div>

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">{errors.submit}</div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
          Inscripción registrada exitosamente. Redirigiendo...
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Datos de la Inscripción</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cliente *</label>
              <select name="clienteId" value={form.clienteId} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
                <option value="">Seleccionar cliente...</option>
                {clientes.map((c) => <option key={c.id} value={c.id}>{c.codigoCliente} - {c.nombreCompleto}</option>)}
              </select>
              {errors.clienteId && <p className="text-red-500 text-xs mt-1">{errors.clienteId}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Membresía *</label>
              <select name="membresiaId" value={form.membresiaId} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
                <option value="">Seleccionar membresía...</option>
                {membresias.map((m) => <option key={m.id} value={m.id}>{m.nombre} - {formatCurrency(m.precio)}</option>)}
              </select>
              {errors.membresiaId && <p className="text-red-500 text-xs mt-1">{errors.membresiaId}</p>}
            </div>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Movimiento</label>
            <select name="tipoMovimiento" value={form.tipoMovimiento} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
              {TIPOS_MOVIMIENTO.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
            <textarea name="observaciones" value={form.observaciones} onChange={handleChange} rows={2} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
        </div>

        <div className="flex gap-4">
          <button type="submit" disabled={saving || success} className="bg-[#1a1a2e] text-white px-6 py-2 rounded-md text-sm font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50">
            {saving ? "Guardando..." : "Registrar Inscripción"}
          </button>
          <Link href="/clientes" className="bg-gray-200 text-gray-700 px-6 py-2 rounded-md text-sm font-semibold hover:bg-gray-300 transition-colors">
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function InscripcionNuevaPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64 text-gray-500">Cargando...</div>}>
      <InscripcionForm />
    </Suspense>
  );
}
