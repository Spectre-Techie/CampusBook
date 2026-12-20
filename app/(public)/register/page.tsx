"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth/actions";

export default function RegisterPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmittedPendingApproval, setIsSubmittedPendingApproval] =
    useState(false);
  const [isPending, startTransition] = useTransition();

  function validatePasswordMatch(nextPassword: string, nextConfirm: string) {
    // UX convenience only for fast feedback — not a security boundary.
    if (nextConfirm.length > 0 && nextPassword !== nextConfirm) {
      setError("Passwords do not match. Enter the same password in both fields.");
      return false;
    }
    return true;
  }

  function handleConfirmBlur() {
    if (validatePasswordMatch(password, confirmPassword)) {
      setError((prev) =>
        prev === "Passwords do not match. Enter the same password in both fields."
          ? null
          : prev
      );
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    // UX convenience only for fast feedback — not a security boundary.
    if (password !== confirmPassword) {
      setError("Passwords do not match. Enter the same password in both fields.");
      return;
    }

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await signUp(formData);
      if (result?.error) {
        setError(result.error);
      } else if (result?.success && result.hasSession) {
        router.replace("/dashboard");
        router.refresh();
      } else if (result?.success) {
        setIsSubmittedPendingApproval(true);
      }
    });
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5 sm:gap-6">
        {/* Brand Mark */}
        <div className="flex flex-col items-center gap-2 text-center">
          <Link
            href="/"
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded bg-primary-700 text-white">
              <span
                className="material-symbols-outlined text-[20px]"
                aria-hidden="true"
              >
                event_available
              </span>
            </span>
            <span className="text-title-lg tracking-tight text-neutral-900">
              CampusBook
            </span>
          </Link>
        </div>

        {isSubmittedPendingApproval ? (
          /* Post-Signup Confirmation Card */
          <section
            aria-live="polite"
            className="flex flex-col gap-4 rounded border border-neutral-300 bg-white p-5 sm:gap-5 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-warning-100 text-warning-700 sm:h-11 sm:w-11">
                <span
                  className="material-symbols-outlined text-[20px] sm:text-[22px]"
                  aria-hidden="true"
                >
                  hourglass_top
                </span>
              </span>

              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full bg-warning-100 px-2.5 py-0.5 text-label-md text-warning-700"
              >
                <span
                  className="material-symbols-outlined text-[14px]"
                  aria-hidden="true"
                >
                  schedule
                </span>
                <span>Pending</span>
              </span>
            </div>

            <div className="flex flex-col gap-1.5 text-center sm:gap-2">
              <h1 className="text-headline-md text-neutral-900">
                Account created
              </h1>
              <p className="text-body-md text-pretty text-neutral-600">
                Your club has been registered and is awaiting review. Once an
                administrator approves it, you&apos;ll be able to submit venue
                booking requests.
              </p>
            </div>

            <div className="flex flex-col gap-1 rounded border border-neutral-300 bg-neutral-50 p-4">
              <span className="text-label-md text-neutral-900">
                What happens next?
              </span>
              <p className="text-body-md text-neutral-600">
                If email confirmation is enabled, confirm the link sent to your
                inbox before signing in.
              </p>
            </div>

            <div className="pt-1 sm:pt-2">
              <Link
                href="/login"
                className="inline-flex w-full cursor-pointer items-center justify-center rounded bg-primary-700 px-4 py-2.5 text-label-lg text-white transition-colors duration-100 ease-out hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
              >
                Proceed to sign in
              </Link>
            </div>
          </section>
        ) : (
          /* Centered Registration Card */
          <section className="flex flex-col gap-5 rounded border border-neutral-300 bg-white p-5 sm:gap-6 sm:p-8">
            <div className="flex flex-col gap-1 text-center">
              <h1 className="text-headline-md text-neutral-900">
                Register your club
              </h1>
              <p className="text-pretty text-body-md text-neutral-600">
                Create an account for your student organization. An
                administrator will verify your club before booking access is
                enabled.
              </p>
            </div>

            <div aria-live="polite" className={error ? undefined : "sr-only"}>
              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded border border-danger-700 bg-danger-100 px-3 py-2.5 text-body-md text-danger-700 sm:px-3.5"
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
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4"
              noValidate
            >
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="full_name"
                  className="text-label-lg text-neutral-900"
                >
                  Full name
                </label>
                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  required
                  disabled={isPending}
                  placeholder="Amina Bello"
                  className="w-full rounded border border-neutral-300 bg-white px-3.5 py-2.5 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="club_name"
                  className="text-label-lg text-neutral-900"
                >
                  Club name
                </label>
                <input
                  id="club_name"
                  name="club_name"
                  type="text"
                  required
                  disabled={isPending}
                  placeholder="Engineering Student Society (NASES)"
                  className="w-full rounded border border-neutral-300 bg-white px-3.5 py-2.5 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="email"
                  className="text-label-lg text-neutral-900"
                >
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={isPending}
                  placeholder="you@example.com"
                  className="w-full rounded border border-neutral-300 bg-white px-3.5 py-2.5 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="password"
                  className="text-label-lg text-neutral-900"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    disabled={isPending}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full rounded border border-neutral-300 bg-white py-2.5 pl-3.5 pr-11 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    disabled={isPending}
                    className="absolute inset-y-0 right-0 flex cursor-pointer items-center rounded-r px-3 text-neutral-600 transition-colors duration-150 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                  >
                    <span
                      className="material-symbols-outlined text-[18px]"
                      aria-hidden="true"
                    >
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="confirm_password"
                  className="text-label-lg text-neutral-900"
                >
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="confirm_password"
                    name="confirm_password"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    disabled={isPending}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onBlur={handleConfirmBlur}
                    placeholder="Re-enter your password"
                    className="w-full rounded border border-neutral-300 bg-white py-2.5 pl-3.5 pr-11 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    aria-pressed={showConfirmPassword}
                    disabled={isPending}
                    className="absolute inset-y-0 right-0 flex cursor-pointer items-center rounded-r px-3 text-neutral-600 transition-colors duration-150 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                  >
                    <span
                      className="material-symbols-outlined text-[18px]"
                      aria-hidden="true"
                    >
                      {showConfirmPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-primary-700 px-4 py-2.5 text-label-lg text-white transition-colors duration-100 ease-out hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-primary-700 motion-reduce:transition-none sm:mt-2"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  group_add
                </span>
                <span>
                  {isPending ? "Creating account..." : "Create account"}
                </span>
              </button>
            </form>

            <div className="border-t border-neutral-300 pt-4 text-center sm:pt-5">
              <p className="text-body-md text-neutral-600">
                Already registered?{" "}
                <Link
                  href="/login"
                  className="cursor-pointer rounded-sm text-label-lg text-primary-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
