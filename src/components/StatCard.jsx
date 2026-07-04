// A metric card for the dashboard — shows a title, value, icon, and optional trend
export default function StatCard({ title, value, icon: Icon, iconColor = 'text-indigo-600', iconBg = 'bg-indigo-50', subtitle }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-start gap-4">
      {/* Icon bubble */}
      <div className={`${iconBg} ${iconColor} p-3 rounded-xl flex-shrink-0`}>
        <Icon size={22} />
      </div>

      {/* Text */}
      <div className="min-w-0">
        <p className="text-sm text-slate-500 font-medium truncate">{title}</p>
        <p className="text-2xl font-bold text-slate-800 mt-0.5 leading-tight">{value}</p>
        {subtitle && (
          <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
