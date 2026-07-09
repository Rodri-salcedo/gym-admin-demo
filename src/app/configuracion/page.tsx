"use client";

import { useState, useEffect } from "react";

export default function ConfiguracionPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    nombreGimnasio: "",
    telefono: "",
    direccion: "",
    colorPrincipal: "#1a1a2e",
    diasPorVencer: "5",
    moneda: "Q",
    correoAdministrador: "",
    mensajeGeneralWhatsapp: "",
  });

  useEffect(() => {
    fetch("/api/configuracion")
      .then((r) => r.json())
      .then((d) => {
        setForm({
          nombreGimnasio: d.nombreGimnasio || "",
          telefono: d.telefono || "",
          direccion: d.direccion || "",
          colorPrincipal: d.colorPrincipal || "#1a1a2e",
          diasPorVencer: String(d.diasPorVencer || 5),
          moneda: d.moneda || "Q",
          correoAdministrador: d.correoAdministrador || "",
          mensajeGeneralWhatsapp: d.mensajeGeneralWhatsapp || "",
        });
      })
      .catch(() => setErrors({ submit: "Error al cargar configuración" }))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    try {
      const res = await fetch("/api/configuracion", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          diasPorVencer: parseInt(form.diasPorVencer),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setErrors({ submit: data.error || "Error al guardar" });
        return;
      }

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setErrors({ submit: "Error de conexión" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Cargando...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[#1a1a2e]">Configuración</h1>

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">{errors.submit}</div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
          Configuración guardada exitosamente
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Información del Gimnasio</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Gimnasio</label>
              <input name="nombreGimnasio" value={form.nombreGimnasio} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
              <input name="telefono" value={form.telefono} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Correo Administrador</label>
              <input name="correoAdministrador" type="email" value={form.correoAdministrador} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
              <input name="direccion" value={form.direccion} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Configuración del Sistema</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Color Principal</label>
              <div className="flex gap-2 items-center">
                <input name="colorPrincipal" type="color" value={form.colorPrincipal} onChange={handleChange} className="h-10 w-14 border border-gray-300 rounded-md cursor-pointer" />
                <span className="text-sm text-gray-500">{form.colorPrincipal}</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Días para Aviso de Vencimiento</label>
              <input name="diasPorVencer" type="number" min="1" value={form.diasPorVencer} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Moneda</label>
              <select name="moneda" value={form.moneda} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]">
                <option value="Q">Quetzales (Q)</option>
                <option value="$">Dólares ($)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#1a1a2e] border-b pb-2">Mensajes</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mensaje General de WhatsApp</label>
            <textarea name="mensajeGeneralWhatsapp" value={form.mensajeGeneralWhatsapp} onChange={handleChange} rows={4} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#f5c518]" placeholder="Mensaje que se usará por defecto para WhatsApp..." />
          </div>
        </div>

        <button type="submit" disabled={saving} className="bg-[#1a1a2e] text-white px-6 py-2 rounded-md text-sm font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50">
          {saving ? "Guardando..." : "Guardar Configuración"}
        </button>
      </form>
    </div>
  );
}
