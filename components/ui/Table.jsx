export default function Table({head, children}) {
  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow-sm border border-slate-200">
      <table className="w-full">
        <thead>
          <tr className="bg-slate-50">
            {head.map((h, i) => (
              <th key={i} className="px-4 py-3 text-left text-sm font-semibold text-slate-700">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
