"use client";
import { useState } from "react";

type Props = React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string };

export default function Field({ label, error, hint, type = "text", id, ...rest }: Props) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const fieldId = id ?? rest.name;

  return (
    <div>
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-slate-800">{label}</label>
      <div className="relative">
        <input
          id={fieldId}
          type={isPassword && show ? "text" : type}
          aria-invalid={!!error}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-4 ${
            error ? "border-rose-400 focus:ring-rose-100" : "border-slate-300 focus:border-teal-600 focus:ring-teal-600/15"
          } ${isPassword ? "pr-16" : ""}`}
          {...rest}
        />
        {isPassword && (
          <button type="button" onClick={() => setShow(!show)} aria-pressed={show}
            className="absolute inset-y-0 right-2 my-auto h-8 rounded-md px-2 text-sm font-medium text-teal-700 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700">
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {error ? <p className="mt-1.5 text-sm text-rose-600">{error}</p> : hint ? <p className="mt-1.5 text-sm text-slate-500">{hint}</p> : null}
    </div>
  );
}