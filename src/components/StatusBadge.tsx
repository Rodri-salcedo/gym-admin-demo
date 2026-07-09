interface StatusBadgeProps {
  status: string;
  type?: "membresia" | "pago" | "estado" | "generico";
}

const colors: Record<string, Record<string, string>> = {
  membresia: {
    Activa: "bg-green-100 text-green-800 border-green-200",
    "Por vencer": "bg-yellow-100 text-yellow-800 border-yellow-200",
    Vencida: "bg-red-100 text-red-800 border-red-200",
    Cancelada: "bg-gray-100 text-gray-800 border-gray-200",
  },
  pago: {
    Pagado: "bg-green-100 text-green-800 border-green-200",
    Parcial: "bg-yellow-100 text-yellow-800 border-yellow-200",
    Pendiente: "bg-red-100 text-red-800 border-red-200",
  },
  estado: {
    Activo: "bg-green-100 text-green-800 border-green-200",
    Inactivo: "bg-red-100 text-red-800 border-red-200",
  },
};

export default function StatusBadge({ status, type = "generico" }: StatusBadgeProps) {
  const colorMap = colors[type] || {};
  const className = colorMap[status] || "bg-gray-100 text-gray-800 border-gray-200";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${className}`}
    >
      {status}
    </span>
  );
}
