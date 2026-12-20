import Link from "next/link";
import { redirect } from "next/navigation";
import { SubmitButton } from "@/components/SubmitButton";
import { signOut } from "@/lib/auth/actions";
import { formatRole } from "@/lib/format/labels";
import { createClient } from "@/lib/supabase/server";

export default async function ClubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error(
      "[ClubLayout] Failed to load profile for authenticated user:",
      profileError.code,
      profileError.message
    );
  }

  if (profileError || !profile) {
    const diagnosticMessage =
      profileError?.code === "42P17"
        ? "Database RLS recursion detected on profiles (SQLSTATE 42P17). Execute supabase/migration-003-fix-profiles-rls.sql in the Supabase SQL Editor, then reload this page."
        : profileError
          ? `Unable to load your profile record (code ${profileError.code}). Verify your Supabase schema migrations and reload this page.`
          : "Your session is authenticated, but no matching row exists in public.profiles for this account.";

    return (
      <div className="flex min-h-screen flex-col bg-neutral-50">
        <header className="border-b border-neutral-300 bg-surface">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-6 sm:px-6">
            <Link
              href="/dashboard"
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:gap-2.5"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-primary-700 text-white">
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  event_available
                </span>
              </span>
              <span className="text-title-md tracking-tight text-neutral-900">
                CampusBook
              </span>
            </Link>

            <form action={signOut}>
              <SubmitButton
                pendingLabel="Signing out…"
                className="cursor-pointer rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-lg text-neutral-900 transition-colors duration-100 ease-out hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
              >
                Sign out
              </SubmitButton>
            </form>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[720px] px-4 py-8 sm:px-6 sm:py-12">
          <div
            role="alert"
            className="rounded border border-danger-700 bg-danger-100 p-4 text-danger-700 sm:p-6"
          >
            <h1 className="text-title-lg">Profile lookup failed</h1>
            <p className="mt-2 text-body-md">{diagnosticMessage}</p>
          </div>
        </main>
      </div>
    );
  }

  const isAdmin =
    profile.role === "facility_admin" || profile.role === "super_admin";

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <header className="border-b border-neutral-300 bg-surface">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-6 sm:px-6">
          <div className="flex h-full items-center gap-5 sm:gap-8">
            <Link
              href="/dashboard"
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:gap-2.5"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-primary-700 text-white">
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  event_available
                </span>
              </span>
              <span className="text-title-md tracking-tight text-neutral-900">
                CampusBook
              </span>
            </Link>

            <nav
              aria-label="Club navigation"
              className="flex h-full items-center gap-4 sm:gap-6"
            >
              <Link
                href="/dashboard"
                aria-current="page"
                className="inline-flex h-full cursor-pointer items-center border-b-2 border-primary-700 text-label-lg text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-700"
              >
                Dashboard
              </Link>
              {isAdmin ? (
                <Link
                  href="/requests"
                  className="inline-flex h-full cursor-pointer items-center border-b-2 border-transparent text-label-lg text-neutral-600 transition-colors duration-100 ease-out hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-700 motion-reduce:transition-none"
                >
                  Admin Queue
                </Link>
              ) : null}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-1.5 text-right sm:flex">
              <span className="text-label-lg text-neutral-900">
                {profile.full_name}
              </span>
              <span className="text-label-md text-neutral-600">
                · {formatRole(profile.role)}
              </span>
            </div>

            <form action={signOut}>
              <SubmitButton
                pendingLabel="Signing out…"
                className="cursor-pointer rounded border border-neutral-300 bg-surface px-3.5 py-2 text-label-lg text-neutral-900 transition-colors duration-100 ease-out hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 motion-reduce:transition-none"
              >
                Sign out
              </SubmitButton>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
