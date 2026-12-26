import React from "react";
import type { FormState } from "@/app/actions/auth";

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  hint?: string;
}

export function FormField({ name, label, hint, ...input }: FormFieldProps) {
  const hintId = hint ? `${name}-hint` : undefined;
  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} className="form-input" aria-describedby={hintId} {...input} />
      {hint ? (
        <span id={hintId} className="form-hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  const text = state.error ?? state.success;
  if (!text) return null;
  return (
    <p
      role={state.error ? "alert" : "status"}
      className="form-message"
      data-tone={state.error ? "error" : "success"}
    >
      {text}
    </p>
  );
}
