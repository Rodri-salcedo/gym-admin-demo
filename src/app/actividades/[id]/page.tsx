"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Coach { id: number; nombreCompleto: string; }

export default function EditarActividadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    nombreActividad: "",
    coachId: "",
    dias: "",
    horaInicio: "",
    horaFinalizacion: "",
    cupoMaximo: "",
    estado: "Activo",
    descripcion: "",
    observaciones: "",
  });

  useEffect(() => {
    Promise.all([
      fetch(`/api/actividades`).then((r) => r.json()),
      fetch("/api/coaches").then((r) => r.json()),
    ]).then(([actividades, coachesData]) => {
      setCoaches(coachesData);
      const act = actividades.find((a: { id: number }) => a.id === parseInt(id));
      if (act) {
        setForm({
          nombreActividad: act.nombreActividad || "",
          coachId: act.coachId ? String(act.coachId) : "",
          dias: act.dias || "",
          horaInicio: act.horaInicio || "",
          horaFinalizacion: act.horaFinalizacion || "",
          cupoMaximo: act.cupoMaximo ? String(act.cupoMaximo) : "",
          estado: act.estado || "Activo",
          descripcion: act.descripcion || "",
          observaciones: act.observaciones || "",
        });
      }
    }).catch(() => setErrors({ submit: "Error al cargar actividad" }))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        nombreActividad: form.nombreActividad,
        dias: form.dias,
        horaInicio: form.horaInicio,
        horaFinalizacion: form.horaFinalizacion,
        cupoMaximo: form.cupoMaximo ? parseInt(form.cupoMaximo) : 0,
        estado: form.estado,
        descripcion: form.descripcion,
        observaciones: form.observaciones,
      };
      if (form.coachId) payload.coachId = parseInt(form.coachId);

      const res = await fetch(`/api/actividades/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        setErrors({ submit: data.error || "Error al guardar" });
        return;
      }
      router.push("/actividades");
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
        <Link href="/actividades" className="text-gray-500 hover:text-gray-700">← Volver</Link>
        <h1 className="text-2xl font-bold text-[#1a1a2e]">Editar Actividad</h1>
      </div>

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">{errors.submit}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de Actividad *</label>
            <input name="nombreActividad" value={form.nombreActividad} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Coach</label>
            <select name="coachId" value={form.coachId} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
              <option value="">Sin coach</option>
              {coaches.map((c) => <option key={c.id} value={c.id}>{c.nombreCompleto}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Días</label>
            <input name="dias" value={form.dias} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hora Inicio</label>
            <input name="horaInicio" type="time" value={form.horaInicio} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hora Fin</label>
            <input name="horaFinalizacion" type="time" value={form.horaFinalizacion} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cupo Máximo</label>
            <input name="cupoMaximo" type="number" min="0" value={form.cupoMaximo} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <select name="estado" value={form.estado} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={2} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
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
          <Link href="/actividades" className="bg-gray-200 text-gray-700 px-6 py-2 rounded-md text-sm font-semibold hover:bg-gray-300 transition-colors">
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
