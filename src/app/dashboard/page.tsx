import { requireUser } from "@/lib/supabase/auth";

import { logout } from "./actions";

type DashboardPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const params = await searchParams;
  const profile = await requireUser();

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12">
      <section className="mx-auto w-full max-w-4xl rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-gray-500">
              GPS Attendance System
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Dashboard
            </h1>

            <p className="mt-2 text-gray-600">
              Chào mừng, {profile.full_name || profile.email}.
            </p>
          </div>

          <form action={logout}>
            <button
              type="submit"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-900 transition hover:bg-gray-100"
            >
              Đăng xuất
            </button>
          </form>
        </div>

        {params.error === "forbidden" && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            Bạn không có quyền truy cập trang dành cho quản trị viên.
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <article className="rounded-lg border border-gray-200 p-5">
            <p className="text-sm text-gray-500">Email</p>
            <p className="mt-1 font-medium text-gray-900">
              {profile.email}
            </p>
          </article>

          <article className="rounded-lg border border-gray-200 p-5">
            <p className="text-sm text-gray-500">Số điện thoại</p>
            <p className="mt-1 font-medium text-gray-900">
              {profile.phone || "Chưa cập nhật"}
            </p>
          </article>

          <article className="rounded-lg border border-gray-200 p-5">
            <p className="text-sm text-gray-500">Vai trò</p>
            <p className="mt-1 font-medium capitalize text-gray-900">
              {profile.role}
            </p>
          </article>

          <article className="rounded-lg border border-gray-200 p-5">
            <p className="text-sm text-gray-500">Trạng thái</p>
            <p className="mt-1 font-medium text-gray-900">
              Đang hoạt động
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}