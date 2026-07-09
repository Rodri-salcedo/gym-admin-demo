import Link from "next/link";

interface DataTableProps {
  columns: { key: string; label: string }[];
  data: Record<string, unknown>[];
  basePath?: string;
  actions?: (row: Record<string, unknown>) => React.ReactNode;
  idKey?: string;
}

export default function DataTable({
  columns,
  data,
  basePath,
  actions,
  idKey = "id",
}: DataTableProps) {
  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {col.label}
              </th>
            ))}
            {(basePath || actions) && (
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (basePath || actions ? 1 : 0)}
                className="px-4 py-8 text-center text-gray-500"
              >
                No hay registros
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr key={String(row[idKey] ?? idx)} className="hover:bg-gray-50">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-sm text-gray-700">
                    {row[col.key] != null ? String(row[col.key]) : "-"}
                  </td>
                ))}
                {(basePath || actions) && (
                  <td className="px-4 py-3 text-sm">
                    <div className="flex gap-2">
                      {basePath && (
                        <Link
                          href={`${basePath}/${row[idKey]}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Ver
                        </Link>
                      )}
                      {actions && actions(row)}
                    </div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
