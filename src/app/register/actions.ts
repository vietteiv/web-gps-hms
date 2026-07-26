"use server";

import { redirect } from "next/navigation";
import { adminSupabase } from "@/lib/supabase/admin";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string) {
  return /^[0-9+\-()\s]{7,20}$/.test(phone);
}

export async function registerEmployee(formData: FormData) {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  if (!fullName || !phone || !email) {
    redirect("/register?error=missing-fields");
  }

  if (fullName.length < 2 || fullName.length > 100) {
    redirect("/register?error=missing-fields");
  }

  if (!isValidEmail(email)) {
    redirect("/register?error=invalid-email");
  }

  if (!isValidPhone(phone)) {
    redirect("/register?error=invalid-phone");
  }

  const { data: hasSlot, error: slotError } =
    await adminSupabase.rpc("has_available_user_slot");

  if (slotError) {
    console.error("User slot check failed:", slotError);
    redirect("/register?error=registration-failed");
  }

  if (!hasSlot) {
    redirect("/register?error=user-limit-reached");
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { error } =
    await adminSupabase.auth.admin.inviteUserByEmail(email, {
      data: {
        full_name: fullName,
        phone,
      },
      redirectTo: `${siteUrl}/set-password`,
    });

  if (error) {
    console.error("Registration invitation failed:", {
      message: error.message,
      status: error.status,
      code: error.code,
    });

    const errorText = error.message.toLowerCase();

    if (
      errorText.includes("already") ||
      errorText.includes("registered") ||
      errorText.includes("exists")
    ) {
      redirect("/register?error=email-already-exists");
    }

    if (
      errorText.includes("rate") ||
      error.status === 429
    ) {
      redirect("/register?error=email-rate-limit");
    }

    redirect("/register?error=registration-failed");
  }

  redirect("/register?success=invitation-sent");
}