"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const menuItems = [
  { label: "Dashboard", href: "/", icon: "📊" },
  { label: "Clientes", href: "/clientes", icon: "👥" },
  { label: "Membresías", href: "/membresias", icon: "🏋️" },
  { label: "Inscribir / Renovar", href: "/inscripciones/nueva", icon: "📝" },
  { label: "Pagos", href: "/pagos", icon: "💰" },
  { label: "Cuentas por cobrar", href: "/cuentas-por-cobrar", icon: "📋" },
  { label: "Próximos a vencer", href: "/proximos-a-vencer", icon: "⏰" },
  { label: "Vencidos", href: "/vencidos", icon: "❌" },
  { label: "Coaches", href: "/coaches", icon: "👨‍🏫" },
  { label: "Actividades", href: "/actividades", icon: "🎯" },
  { label: "Asistencia", href: "/asistencia", icon: "✅" },
  { label: "Reportes", href: "/reportes", icon: "📈" },
  { label: "Configuración", href: "/configuracion", icon: "⚙️" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 z-50 lg:hidden bg-[#1a1a2e] text-[#f5c518] p-2 rounded-md"
      >
        {open ? "✕" : "☰"}
      </button>
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#1a1a2e] text-white transform transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 flex flex-col h-screen overflow-y-auto`}
      >
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-xl font-bold text-[#f5c518]">Gym Admin</h1>
          <p className="text-xs text-gray-400">Sistema de Administración</p>
        </div>
        <nav className="flex-1 p-2">
          {menuItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm mb-1 transition-colors ${
                  isActive
                    ? "bg-[#f5c518] text-[#1a1a2e] font-semibold"
                    : "text-gray-300 hover:bg-gray-700"
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  );
}
