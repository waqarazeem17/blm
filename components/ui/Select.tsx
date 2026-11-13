"use client";

import type { ComponentProps } from "react";

type SelectProps = {
  label: string;
  id: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
} & Omit<ComponentProps<"select">, "onChange">;

const fieldClasses =
  "w-full rounded-ctl border border-line bg-surface px-3.5 py-2.5 text-[15px] text-text " +
  "transition-[border-color,box-shadow] duration-150 " +
  "focus:outline-none focus:border-accent/60 focus:shadow-[0_0_0_3px_rgba(168,85,247,.2)] " +
  "disabled:cursor-default disabled:opacity-70";

export default function Select({ label, id, className = "", children, ...rest }: SelectProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-text">
        {label}
      </label>
      <select id={id} className={fieldClasses} {...rest}>
        {children}
      </select>
    </div>
  );
}
