"use client";

import * as React from "react";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = "", ...props }, ref) => {
    return (
      <textarea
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

Textarea.displayName = "Textarea";
