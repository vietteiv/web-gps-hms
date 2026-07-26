import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = searchParams.get("next") ?? "/set-password";

  const redirectUrl = request.nextUrl.clone();

  redirectUrl.pathname = next.startsWith("/")
    ? next
    : "/set-password";

  redirectUrl.search = "";
  redirectUrl.hash = "";

  if (!tokenHash || type !== "invite") {
    redirectUrl.pathname = "/set-password";
    redirectUrl.searchParams.set(
      "error",
      "invalid-invitation",
    );

    return NextResponse.redirect(redirectUrl);
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type,
  });

  if (error) {
    console.error("Invitation verification failed:", {
      message: error.message,
      status: error.status,
      code: error.code,
    });

    redirectUrl.pathname = "/set-password";
    redirectUrl.searchParams.set(
      "error",
      "invalid-invitation",
    );

    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.redirect(redirectUrl);
}