"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useFormStatus } from "react-dom";

type SubmitButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type"
> & {
  children: ReactNode;
  pendingLabel?: string;
};

export function SubmitButton({
  children,
  pendingLabel,
  className = "",
  disabled,
  ...rest
}: SubmitButtonProps) {
  const { pending } = useFormStatus();
  const isDisabled = Boolean(disabled) || pending;

  return (
    <button
      type="submit"
      disabled={isDisabled}
      aria-busy={pending || undefined}
      className={`inline-flex items-center justify-center gap-1.5 disabled:cursor-not-allowed disabled:opacity-60 ${className}`.trim()}
      {...rest}
    >
      {pending ? (
        <span
          className="material-symbols-outlined text-[16px] animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        >
          progress_activity
        </span>
      ) : null}
      <span>{pending && pendingLabel ? pendingLabel : children}</span>
    </button>
  );
}
