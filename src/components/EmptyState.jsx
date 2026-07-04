// Shown when a list is empty
import { PackageOpen } from 'lucide-react';

export default function EmptyState({ title = 'Nothing here yet', description = '' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="bg-slate-100 text-slate-400 p-5 rounded-full mb-4">
        <PackageOpen size={32} />
      </div>
      <h3 className="text-base font-semibold text-slate-600">{title}</h3>
      {description && (
        <p className="text-sm text-slate-400 mt-1 max-w-xs">{description}</p>
      )}
    </div>
  );
}
