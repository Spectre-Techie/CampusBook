"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth/actions";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await signIn(formData);
      if (result?.error) {
        setError(result.error);
      } else if (result?.success) {
        router.replace("/dashboard");
        router.refresh();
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

        {/* Centered Auth Card */}
        <section className="flex flex-col gap-5 rounded border border-neutral-300 bg-surface p-5 sm:gap-6 sm:p-8">
          <div className="flex flex-col gap-1 text-center">
            <h1 className="text-headline-md text-neutral-900">Sign in</h1>
            <p className="text-pretty text-body-md text-neutral-600">
              Access your organization dashboard or the administrative review
              queue.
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
                placeholder="name@university.edu"
                className="w-full rounded border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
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
                  autoComplete="current-password"
                  required
                  disabled={isPending}
                  placeholder="Enter your password"
                  className="w-full rounded border border-neutral-300 bg-neutral-50 py-2.5 pl-3.5 pr-11 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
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

            <button
              type="submit"
              disabled={isPending}
              className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-primary-700 px-4 py-2.5 text-label-lg text-white transition-colors duration-100 ease-out hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-primary-700 motion-reduce:transition-none sm:mt-2"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                login
              </span>
              <span>{isPending ? "Signing in..." : "Sign in"}</span>
            </button>
          </form>

          <div className="border-t border-neutral-300 pt-4 text-center sm:pt-5">
            <p className="text-body-md text-neutral-600">
              New student organization?{" "}
              <Link
                href="/register"
                className="cursor-pointer rounded-sm text-label-lg text-primary-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
              >
                Register your club
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
