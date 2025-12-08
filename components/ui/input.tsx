"use client";

import * as React from "react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={[
          "w-full rounded-md border border-slate-300",
          "bg-white text-slate-900 placeholder:text-slate-400",
          "px-3 py-2 text-sm",
          "focus:outline-none focus:ring-2 focus:ring-emerald-500",
          "disabled:bg-slate-100 disabled:text-slate-500",
          className,
        ].join(" ")}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

// Backwards compatibility: old code importing TextInput will still work
export const TextInput = Input;
