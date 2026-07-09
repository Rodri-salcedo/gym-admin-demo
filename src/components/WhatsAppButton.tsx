interface WhatsAppButtonProps {
  telefono: string;
  mensaje: string;
  label?: string;
  className?: string;
}

export default function WhatsAppButton({
  telefono,
  mensaje,
  label = "WhatsApp",
  className = "",
}: WhatsAppButtonProps) {
  const numero = telefono.replace(/[^0-9]/g, "");
  if (!numero) return null;

  const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${className}`}
    >
      {label}
    </a>
  );
}
