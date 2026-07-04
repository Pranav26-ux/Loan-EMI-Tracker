// Badge for status labels like Active / Closed / Overdue
// color: 'green' | 'red' | 'blue' | 'yellow' | 'gray'
export default function Badge({ children, color = 'gray' }) {
  const colors = {
    green: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    red: 'bg-red-50 text-red-700 ring-1 ring-red-200',
    blue: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200',
    yellow: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    gray: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[color]}`}
    >
      {children}
    </span>
  );
}
