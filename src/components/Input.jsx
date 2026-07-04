// A styled text input component
export default function Input({
  label,
  id,
  type = 'text',
  placeholder = '',
  value,
  onChange,
  required = false,
  min,
  max,
  step,
  className = '',
  error = '',
}) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        min={min}
        max={max}
        step={step}
        className={`w-full px-3 py-2 rounded-lg border text-sm text-slate-800 placeholder-slate-400 
          focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition
          ${error ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-white'}`}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
