"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const TIPOS = ["Por día", "Semanal", "Mensual", "Anual"];
const ACCESOS = ["Todas", "Ninguna", "No incluye"];

export default function EditarMembresiaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    nombre: "",
    duracionDias: "",
    precio: "",
    tipoMembresia: "Mensual",
    accesoActividades: "Todas",
    descripcion: "",
    observaciones: "",
  });

  useEffect(() => {
    fetch(`/api/membresias/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setForm({
          nombre: d.nombre || "",
          duracionDias: String(d.duracionDias || ""),
          precio: String(d.precio || ""),
          tipoMembresia: d.tipoMembresia || "Mensual",
          accesoActividades: d.accesoActividades || "Todas",
          descripcion: d.descripcion || "",
          observaciones: d.observaciones || "",
        });
      })
      .catch(() => setErrors({ submit: "Error al cargar membresía" }))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/membresias/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: form.nombre,
          duracionDias: parseInt(form.duracionDias),
          precio: parseFloat(form.precio),
          tipoMembresia: form.tipoMembresia,
          accesoActividades: form.accesoActividades,
          descripcion: form.descripcion,
          observaciones: form.observaciones,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setErrors({ submit: data.error || "Error al guardar" });
        return;
      }
      router.push("/membresias");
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
        <Link href="/membresias" className="text-gray-500 hover:text-gray-700">← Volver</Link>
        <h1 className="text-2xl font-bold text-[#1a1a2e]">Editar Membresía</h1>
      </div>

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">{errors.submit}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input name="nombre" value={form.nombre} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duración (días) *</label>
            <input name="duracionDias" type="number" value={form.duracionDias} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio (Q) *</label>
            <input name="precio" type="number" step="0.01" value={form.precio} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Membresía</label>
            <select name="tipoMembresia" value={form.tipoMembresia} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
              {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Acceso a Actividades</label>
            <select name="accesoActividades" value={form.accesoActividades} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
              {ACCESOS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={3} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones</label>
            <textarea name="observaciones" value={form.observaciones} onChange={handleChange} rows={2} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button type="submit" disabled={saving} className="bg-[#1a1a2e] text-white px-6 py-2 rounded-md text-sm font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50">
            {saving ? "Guardando..." : "Guardar Cambios"}
          </button>
          <Link href="/membresias" className="bg-gray-200 text-gray-700 px-6 py-2 rounded-md text-sm font-semibold hover:bg-gray-300 transition-colors">
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
