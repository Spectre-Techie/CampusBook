"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthActionResult = {
  error?: string;
  success?: boolean;
  hasSession?: boolean;
};

export async function signUp(formData: FormData): Promise<AuthActionResult> {
  const full_name = String(formData.get("full_name") ?? "").trim();
  const club_name = String(formData.get("club_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!full_name || !club_name || !email || !password) {
    return {
      error: "Complete all required fields before submitting.",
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
          club_name,
        },
      },
    });

    if (error) {
      return { error: error.message };
    }

    if (data.user?.identities && data.user.identities.length === 0) {
      return {
        error: "An account with this email already exists. Sign in instead.",
      };
    }

    hasSession = Boolean(data.session);
  } catch {
    return {
      error: "Unable to complete registration right now. Choose try again in a moment.",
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
      return { error: error.message };
    }
  } catch {
    return {
      error: "Unable to sign in right now. Try again shortly.",
    };
  }

  return { success: true };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
