import Link from "next/link";

import { login } from "./actions";

import { redirectAuthenticatedUser } from "@/lib/supabase/auth";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    success?: string;
  }>;
};

const errorMessages: Record<string, string> = {
  "missing-fields": "Vui lòng nhập đầy đủ email và mật khẩu.",
  "invalid-credentials": "Email hoặc mật khẩu không chính xác.",
  "login-required": "Vui lòng đăng nhập để tiếp tục.",
  "account-disabled":
    "Tài khoản của bạn đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên.",
  "profile-not-found":
    "Không tìm thấy hồ sơ tài khoản. Vui lòng liên hệ quản trị viên.",
};

const successMessages: Record<string, string> = {
  "account-completed":
    "Tài khoản đã được hoàn tất. Bạn có thể đăng nhập bằng mật khẩu mới.",
  "logged-out": "Bạn đã đăng xuất thành công.",
};

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  await redirectAuthenticatedUser();

  const params = await searchParams;

  const errorMessage = params.error
    ? errorMessages[params.error]
    : undefined;

  const successMessage = params.success
    ? successMessages[params.success]
    : undefined;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <section className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Đăng nhập
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Đăng nhập để truy cập hệ thống chấm công GPS.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {successMessage}
          </div>
        )}

        <form action={login} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Email
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="example@email.com"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-black focus:ring-1 focus:ring-black"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Mật khẩu
            </label>

            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={8}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-black focus:ring-1 focus:ring-black"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-black px-4 py-3 font-medium text-white transition hover:bg-gray-800"
          >
            Đăng nhập
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Chưa có tài khoản?{" "}
          <Link
            href="/register"
            className="font-medium text-black underline-offset-4 hover:underline"
          >
            Đăng ký
          </Link>
        </p>
      </section>
    </main>
  );
}