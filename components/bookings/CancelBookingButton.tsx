"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { cancelBookingRequest } from "@/lib/bookings/cancel";

type CancelBookingButtonProps = {
  bookingId: string;
  title: string;
  disabled: boolean;
  disabledReason: string;
};

export function CancelBookingButton({
  bookingId,
  title,
  disabled,
  disabledReason,
}: CancelBookingButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
  const keepButtonRef = useRef<HTMLButtonElement | null>(null);
  const shouldRestoreFocusRef = useRef(false);
  const disabledReasonId = useId();

  useEffect(() => {
    if (isConfirming) {
      keepButtonRef.current?.focus();
    } else if (shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      triggerButtonRef.current?.focus();
    }
  }, [isConfirming]);

  function handleClose() {
    if (isPending) return;
    shouldRestoreFocusRef.current = true;
    setError(null);
    setIsConfirming(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      handleClose();
    }
  }

  function handleConfirm() {
    setError(null);
    startTransition(async () => {
      const result = await cancelBookingRequest(bookingId);
      if (result.ok) {
        shouldRestoreFocusRef.current = false;
        setIsConfirming(false);
      } else {
        setError(result.error);
      }
    });
  }

  if (isConfirming) {
    return (
      <div
        role="region"
        aria-label={`Confirm cancellation for ${title}`}
        onKeyDown={handleKeyDown}
        className="flex flex-col gap-3 rounded border border-neutral-300 bg-neutral-50 p-3.5"
      >
        <p className="text-body-md text-neutral-900">
          Cancel &ldquo;{title}&rdquo;? This cannot be undone.
        </p>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded border border-danger-700/25 bg-danger-100 px-3 py-2 text-body-md text-danger-700"
          >
            <span
              className="material-symbols-outlined mt-0.5 shrink-0 text-[18px]"
              aria-hidden="true"
            >
              error
            </span>
            <span>{error}</span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            ref={keepButtonRef}
            type="button"
            disabled={isPending}
            onClick={handleClose}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-lg text-neutral-900 transition-colors duration-100 ease-out hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
          >
            Keep booking
          </button>

          <button
            type="button"
            disabled={isPending}
            aria-busy={isPending || undefined}
            onClick={handleConfirm}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded bg-danger-700 px-3.5 py-2 text-label-lg text-white transition-colors duration-100 ease-out hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
          >
            {isPending ? (
              <span
                className="material-symbols-outlined text-[16px] animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              >
                progress_activity
              </span>
            ) : null}
            <span>{isPending ? "Cancelling…" : "Yes, cancel"}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1.5 sm:items-end">
      <button
        ref={triggerButtonRef}
        type="button"
        disabled={disabled}
        aria-disabled={disabled || undefined}
        aria-describedby={disabled && disabledReason ? disabledReasonId : undefined}
        onClick={() => {
          if (disabled) return;
          setError(null);
          setIsConfirming(true);
        }}
        className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-lg text-neutral-900 transition-colors duration-100 ease-out hover:border-danger-700 hover:text-danger-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-neutral-300 disabled:hover:text-neutral-900 motion-reduce:transition-none"
      >
        Cancel request
      </button>

      {disabled && disabledReason ? (
        <p
          id={disabledReasonId}
          className="text-body-md text-neutral-600 sm:text-right"
        >
          {disabledReason}
        </p>
      ) : null}
    </div>
  );
}
