import React from "react";

type TextInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  helperText?: string;
  error?: string;
};

export function TextInput({
  label,
  helperText,
  error,
  id,
  name,
  className = "",
  ...props
}: TextInputProps) {
  const inputId = id ?? name ?? undefined;

  return (
    <div className="space-y-1">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        className={[
          "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm",
          "text-slate-900 placeholder:text-slate-400 shadow-sm",
          "focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      />
      {helperText && !error && (
        <p className="text-xs text-slate-500">{helperText}</p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
