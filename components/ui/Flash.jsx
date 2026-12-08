export default function Flash({msg}) {
  if (!msg) return null;
  return <div className="mb-4 p-4 bg-green-50 text-green-700 rounded-md border border-green-200">{msg}</div>;
}
