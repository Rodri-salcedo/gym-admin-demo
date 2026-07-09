interface KPICardProps {
  label: string;
  value: number | string;
  color: string;
}

export default function KPICard({ label, value, color }: KPICardProps) {
  return (
    <div className="bg-white rounded-lg shadow p-4 border-l-4 flex flex-col" style={{ borderLeftColor: color }}>
      <span className="text-xs uppercase tracking-wider text-gray-500 font-medium">{label}</span>
      <span className="text-2xl font-bold mt-1" style={{ color }}>{value}</span>
    </div>
  );
}
