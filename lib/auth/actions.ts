"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthActionResult = {
  error?: string;
  success?: boolean;
  hasSession?: boolean;
};

function mapAuthError(rawMessage: string, context: "signin" | "signup"): string {
  const lower = rawMessage.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "The email address or password entered is incorrect. Please verify your credentials and try again.";
  }
  if (lower.includes("email not confirmed")) {
    return "Your email address has not been confirmed yet. Please open the verification link sent to your inbox before signing in.";
  }
  if (lower.includes("already registered") || lower.includes("already exists")) {
    return "An account with this email address already exists. Please sign in instead.";
  }
  if (lower.includes("password") && lower.includes("6")) {
    return "Password must be at least 6 characters long.";
  }
  if (lower.includes("rate limit") || lower.includes("too many")) {
    return "Too many attempts were made. Please wait a few minutes before trying again.";
  }
  return context === "signin"
    ? "Unable to sign in with the credentials provided. Please try again."
    : "Unable to complete registration at this time. Please verify your details and try again.";
}

export async function signUp(formData: FormData): Promise<AuthActionResult> {
  const full_name = String(formData.get("full_name") ?? "").trim();
  const registration_number = String(
    formData.get("registration_number") ?? ""
  ).trim();
  const department = String(formData.get("department") ?? "").trim();
  const phone_number = String(formData.get("phone_number") ?? "").trim();
  const club_name = String(formData.get("club_name") ?? "").trim();
  const faculty_or_department = String(
    formData.get("faculty_or_department") ?? ""
  ).trim();
  const club_category = String(formData.get("club_category") ?? "").trim();
  const club_description = String(
    formData.get("club_description") ?? ""
  ).trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (
    !full_name ||
    !registration_number ||
    !department ||
    !phone_number ||
    !club_name ||
    !faculty_or_department ||
    !club_category ||
    !club_description ||
    !email ||
    !password
  ) {
    return {
      error: "Please complete all required fields before submitting.",
    };
  }

  let hasSession = false;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name,
          registration_number,
          department,
          phone_number,
          club_name,
          faculty_or_department,
          club_category,
          club_description: club_description.slice(0, 500),
        },
      },
    });

    if (error) {
      console.error("[signUp]", error.message);
      return { error: mapAuthError(error.message, "signup") };
    }

    if (data.user?.identities && data.user.identities.length === 0) {
      return {
        error:
          "An account with this email address already exists. Please sign in instead.",
      };
    }

    hasSession = Boolean(data.session);
  } catch {
    return {
      error:
        "Unable to complete registration at this time. Please try again shortly.",
    };
  }

  // If Supabase requires email confirmation first, no session exists yet;
  // return success so the register page can display the pending-club notice
  // instead of redirecting to /dashboard and bouncing back to /login.
  if (!hasSession) {
    return { success: true };
  }

  return { success: true, hasSession: true };
}

export async function signIn(formData: FormData): Promise<AuthActionResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return {
      error: "Enter both your email address and password.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("[signIn]", error.message);
      return { error: mapAuthError(error.message, "signin") };
    }
  } catch {
    return {
      error: "Unable to sign in at this time. Please try again shortly.",
    };
  }

  return { success: true };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
