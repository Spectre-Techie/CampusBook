"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth/actions";

const ORGANIZATION_CATEGORIES = [
  "Academic Society",
  "Arts & Culture",
  "Sports & Recreation",
  "Community Service",
  "Faith & Values",
  "Student Governance",
  "Other",
] as const;

const INPUT_CLASS =
  "w-full rounded border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60";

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
      <div
        className={
          isSubmittedPendingApproval
            ? "mx-auto flex w-full max-w-md flex-col gap-5 sm:gap-6"
            : "mx-auto flex w-full max-w-xl flex-col gap-5 sm:gap-6"
        }
      >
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
            className="flex flex-col gap-4 rounded border border-neutral-300 bg-surface p-5 sm:gap-5 sm:p-8"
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
                Registration submitted
              </h1>
              <p className="text-body-md text-pretty text-neutral-600">
                Your student organization registration has been recorded and is
                awaiting administrative verification. Once a Super Administrator
                approves your submission, venue booking privileges will be
                enabled.
              </p>
            </div>

            <div className="flex flex-col gap-1 rounded border border-neutral-300 bg-neutral-50 p-4">
              <span className="text-label-md text-neutral-900">
                What happens next?
              </span>
              <p className="text-body-md text-neutral-600">
                If email confirmation is enabled, please confirm the
                verification link sent to your inbox before signing in.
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
          <section className="flex flex-col gap-5 rounded border border-neutral-300 bg-surface p-5 sm:gap-6 sm:p-8">
            <div className="flex flex-col gap-1 text-center">
              <h1 className="text-headline-md text-neutral-900">
                Register your student organization
              </h1>
              <p className="text-pretty text-body-md text-neutral-600">
                Provide your institutional credentials and organization details.
                A Super Administrator will verify this information before
                activating venue booking access.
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
              className="flex flex-col gap-6"
              noValidate
            >
              {/* Section 1: Student Leader Details */}
              <fieldset className="flex flex-col gap-4 border-t border-neutral-300 pt-4">
                <legend className="pr-2 text-label-md uppercase tracking-wider text-primary-700">
                  1. Student Leader Details
                </legend>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                      placeholder="e.g., Amina Bello"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="registration_number"
                      className="text-label-lg text-neutral-900"
                    >
                      Registration number
                    </label>
                    <input
                      id="registration_number"
                      name="registration_number"
                      type="text"
                      required
                      disabled={isPending}
                      placeholder="e.g., UG21/ICT/1042"
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="department"
                      className="text-label-lg text-neutral-900"
                    >
                      Academic department
                    </label>
                    <input
                      id="department"
                      name="department"
                      type="text"
                      required
                      disabled={isPending}
                      placeholder="e.g., Computer Science"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="phone_number"
                      className="text-label-lg text-neutral-900"
                    >
                      Phone number
                    </label>
                    <input
                      id="phone_number"
                      name="phone_number"
                      type="tel"
                      autoComplete="tel"
                      required
                      disabled={isPending}
                      placeholder="e.g., +234 803 000 0000"
                      className={`${INPUT_CLASS} font-mono`}
                    />
                  </div>
                </div>
              </fieldset>

              {/* Section 2: Student Organization Details */}
              <fieldset className="flex flex-col gap-4 border-t border-neutral-300 pt-4">
                <legend className="pr-2 text-label-md uppercase tracking-wider text-primary-700">
                  2. Organization Profile
                </legend>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="club_name"
                    className="text-label-lg text-neutral-900"
                  >
                    Organization name
                  </label>
                  <input
                    id="club_name"
                    name="club_name"
                    type="text"
                    required
                    disabled={isPending}
                    placeholder="e.g., Engineering Student Society (NASES)"
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="faculty_or_department"
                      className="text-label-lg text-neutral-900"
                    >
                      Host faculty / department
                    </label>
                    <input
                      id="faculty_or_department"
                      name="faculty_or_department"
                      type="text"
                      required
                      disabled={isPending}
                      placeholder="e.g., Faculty of Computing"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="club_category"
                      className="text-label-lg text-neutral-900"
                    >
                      Category
                    </label>
                    <select
                      id="club_category"
                      name="club_category"
                      required
                      defaultValue=""
                      disabled={isPending}
                      className={`${INPUT_CLASS} cursor-pointer`}
                    >
                      <option value="" disabled>
                        Select a category
                      </option>
                      {ORGANIZATION_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="club_description"
                    className="text-label-lg text-neutral-900"
                  >
                    Organization purpose
                  </label>
                  <textarea
                    id="club_description"
                    name="club_description"
                    rows={3}
                    maxLength={500}
                    required
                    disabled={isPending}
                    placeholder="Briefly describe your organization's activities and typical campus events."
                    className={INPUT_CLASS}
                  />
                </div>
              </fieldset>

              {/* Section 3: Account Credentials */}
              <fieldset className="flex flex-col gap-4 border-t border-neutral-300 pt-4">
                <legend className="pr-2 text-label-md uppercase tracking-wider text-primary-700">
                  3. Account Credentials
                </legend>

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
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                        className="w-full rounded border border-neutral-300 bg-neutral-50 py-2.5 pl-3.5 pr-11 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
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
                        className="w-full rounded border border-neutral-300 bg-neutral-50 py-2.5 pl-3.5 pr-11 text-body-md text-neutral-900 placeholder:text-neutral-400 focus:border-primary-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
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
                </div>
              </fieldset>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-primary-700 px-4 py-2.5 text-label-lg text-white transition-colors duration-100 ease-out hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-primary-700 motion-reduce:transition-none"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  group_add
                </span>
                <span>
                  {isPending
                    ? "Submitting registration..."
                    : "Submit registration"}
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
