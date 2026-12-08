export default function Stat({k, v}) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
      <div className="text-sm text-slate-600">{k}</div>
      <div className="text-2xl font-bold text-slate-900">{v}</div>
    </div>
  );
}
