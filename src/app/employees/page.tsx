import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

type UserProfile = {
  id: string;
  email: string;
  full_name: string | null;
  role: "admin" | "employee";
  is_active: boolean;
  onboarding_completed: boolean;
};

export default async function EmployeesPage() {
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
        role,
        is_active,
        onboarding_completed
      `,
    )
    .eq("id", user.id)
    .single();

  const profile = data as UserProfile | null;

  if (profileError || !profile) {
    console.error("Employee page profile lookup failed:", {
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

  if (profile.role !== "admin") {
    redirect("/dashboard?error=forbidden");
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12">
      <section className="mx-auto w-full max-w-5xl rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="border-b border-gray-200 pb-6">
          <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
            GPS Attendance System
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Quản lý nhân viên
          </h1>

          <p className="mt-2 text-gray-600">
            Chào {profile.full_name || profile.email}. Trang này chỉ dành cho
            quản trị viên.
          </p>
        </div>

        <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-8 text-center">
          <p className="font-medium text-gray-900">
            Danh sách nhân viên sẽ được xây dựng trong Sprint 6.
          </p>

          <p className="mt-2 text-sm text-gray-600">
            Hiện tại route đã được bảo vệ bằng session, trạng thái tài khoản và
            role Admin.
          </p>
        </div>
      </section>
    </main>
  );
}