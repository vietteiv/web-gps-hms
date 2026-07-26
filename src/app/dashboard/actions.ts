"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export async function logout() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Logout failed:", {
      message: error.message,
      status: error.status,
      code: error.code,
    });

    redirect("/dashboard?error=logout-failed");
  }

  redirect("/login?success=logged-out");
}