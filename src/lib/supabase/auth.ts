import "server-only";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export type UserRole = "admin" | "employee";

export type UserProfile = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
  onboarding_completed: boolean;
};

type RequireUserOptions = {
  allowedRoles?: UserRole[];
};

export async function requireUser(
  options: RequireUserOptions = {},
): Promise<UserProfile> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login?error=login-required");
  }

  const { data, error: profileError } = await supabase
    .from("users")
    .select(
      `
        id,
        email,
        full_name,
        phone,
        role,
        is_active,
        onboarding_completed
      `,
    )
    .eq("id", user.id)
    .single();

  const profile = data as UserProfile | null;

  if (profileError || !profile) {
    console.error("Profile lookup failed:", {
      message: profileError?.message,
      code: profileError?.code,
      userId: user.id,
    });

    await supabase.auth.signOut();

    redirect("/login?error=profile-not-found");
  }

  if (!profile.is_active) {
    await supabase.auth.signOut();

    redirect("/login?error=account-disabled");
  }

  if (!profile.onboarding_completed) {
    redirect("/set-password");
  }

  if (
    options.allowedRoles &&
    !options.allowedRoles.includes(profile.role)
  ) {
    redirect("/dashboard?error=forbidden");
  }

  return profile;
}

export async function redirectAuthenticatedUser() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }
}