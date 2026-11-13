"use client";

import type { ComponentProps } from "react";

type InputProps = {
  label: string;
  id: string;
  error?: string;
  textarea?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
} & Omit<ComponentProps<"input">, "onChange"> &
  Pick<ComponentProps<"textarea">, "rows">;

const fieldClasses =
  "w-full rounded-ctl border bg-surface px-3.5 py-2.5 text-[15px] text-text " +
  "placeholder:text-muted/70 transition-[border-color,box-shadow] duration-150 " +
  "focus:outline-none focus:border-accent/60 focus:shadow-[0_0_0_3px_rgba(168,85,247,.2)] " +
  "disabled:cursor-default disabled:opacity-70";

export default function Input({
  label,
  id,
  error,
  textarea = false,
  className = "",
  rows,
  ...rest
}: InputProps) {
  const borderClass = error ? "border-down" : "border-line";

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-text">
        {label}
      </label>
      {textarea ? (
        <textarea
          id={id}
          rows={rows ?? 4}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${fieldClasses} ${borderClass} resize-none`}
          {...(rest as ComponentProps<"textarea">)}
        />
      ) : (
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${fieldClasses} ${borderClass}`}
          {...rest}
        />
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-down">
          {error}
        </p>
      )}
    </div>
  );
}
