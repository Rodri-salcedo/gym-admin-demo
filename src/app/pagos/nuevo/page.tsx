"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { METODOS_PAGO } from "@/lib/constants";

interface Cliente { id: number; nombreCompleto: string; codigoCliente: string; }
interface Inscripcion { id: number; saldoPendiente: number; membresia: { nombre: string }; cliente: { nombreCompleto: string }; }

function PagoForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preClienteId = searchParams.get("clienteId") || "";
  const preInscripcionId = searchParams.get("inscripcionId") || "";

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [inscripciones, setInscripciones] = useState<Inscripcion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    clienteId: preClienteId,
    inscripcionId: preInscripcionId,
    montoPagado: "",
    metodoPago: "Efectivo",
    numeroComprobante: "",
    observaciones: "",
  });

  const [selectedInscripcion, setSelectedInscripcion] = useState<Inscripcion | null>(null);

  useEffect(() => {
    fetch("/api/clientes")
      .then((r) => r.json())
      .then((d) => setClientes(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (form.clienteId) {
      fetch(`/api/inscripciones?clienteId=${form.clienteId}`)
        .then((r) => r.json())
        .then((d) => setInscripciones(d.filter((i: Inscripcion) => i.saldoPendiente > 0)))
        .catch(() => setInscripciones([]));
    } else {
      setInscripciones([]);
    }
  }, [form.clienteId]);

  useEffect(() => {
    if (form.inscripcionId) {
      const ins = inscripciones.find((i) => i.id === parseInt(form.inscripcionId));
      setSelectedInscripcion(ins || null);
    } else {
      setSelectedInscripcion(null);
    }
  }, [form.inscripcionId, inscripciones]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clienteId) { setErrors({ clienteId: "Seleccione un cliente" }); return; }
    if (!form.inscripcionId) { setErrors({ inscripcionId: "Seleccione una inscripción" }); return; }
    if (!form.montoPagado || parseFloat(form.montoPagado) <= 0) { setErrors({ montoPagado: "Monto inválido" }); return; }

    const monto = parseFloat(form.montoPagado);
    const saldo = selectedInscripcion?.saldoPendiente || 0;
    if (monto > saldo) {
      setErrors({ montoPagado: `El monto no puede exceder el saldo de ${formatCurrency(saldo)}` });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/pagos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clienteId: parseInt(form.clienteId),
          inscripcionId: parseInt(form.inscripcionId),
          montoPagado: monto,
          metodoPago: form.metodoPago,
          numeroComprobante: form.numeroComprobante,
          observaciones: form.observaciones,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setErrors({ submit: data.error || "Error al registrar pago" });
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push("/pagos"), 1500);
    } catch {
      setErrors({ submit: "Error de conexión" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Cargando...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/pagos" className="text-gray-500 hover:text-gray-700">← Volver</Link>
        <h1 className="text-2xl font-bold text-[#1a1a2e]">Nuevo Pago</h1>
      </div>

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">{errors.submit}</div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
          Pago registrado exitosamente. Redirigiendo...
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Cliente *</label>
          <select name="clienteId" value={form.clienteId} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
            <option value="">Seleccionar cliente...</option>
            {clientes.map((c) => <option key={c.id} value={c.id}>{c.codigoCliente} - {c.nombreCompleto}</option>)}
          </select>
          {errors.clienteId && <p className="text-red-500 text-xs mt-1">{errors.clienteId}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Inscripción *</label>
          <select name="inscripcionId" value={form.inscripcionId} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
            <option value="">Seleccionar inscripción...</option>
            {inscripciones.map((i) => (
              <option key={i.id} value={i.id}>
                {i.membresia.nombre} - Saldo: {formatCurrency(i.saldoPendiente)}
              </option>
            ))}
          </select>
          {errors.inscripcionId && <p className="text-red-500 text-xs mt-1">{errors.inscripcionId}</p>}
        </div>

        {selectedInscripcion && (
          <div className="bg-gray-50 rounded-md p-4 text-sm">
            <span className="text-gray-500">Saldo Pendiente: </span>
            <span className="font-bold text-[#ef4444]">{formatCurrency(selectedInscripcion.saldoPendiente)}</span>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Monto a Pagar (Q) *</label>
          <input name="montoPagado" type="number" step="0.01" min="0" value={form.montoPagado} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          {errors.montoPagado && <p className="text-red-500 text-xs mt-1">{errors.montoPagado}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pago</label>
          <select name="metodoPago" value={form.metodoPago} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
            {METODOS_PAGO.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Número de Comprobante</label>
          <input name="numeroComprobante" value={form.numeroComprobante} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
          <textarea name="observaciones" value={form.observaciones} onChange={handleChange} rows={2} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
        </div>

        <div className="flex gap-4 pt-4">
          <button type="submit" disabled={saving || success} className="bg-[#22c55e] text-white px-6 py-2 rounded-md text-sm font-semibold hover:bg-green-600 transition-colors disabled:opacity-50">
            {saving ? "Guardando..." : "Registrar Pago"}
          </button>
          <Link href="/pagos" className="bg-gray-200 text-gray-700 px-6 py-2 rounded-md text-sm font-semibold hover:bg-gray-300 transition-colors">
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function NuevoPagoPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64 text-gray-500">Cargando...</div>}>
      <PagoForm />
    </Suspense>
  );
}
