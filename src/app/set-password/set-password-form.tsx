"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

export default function SetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("Đang kiểm tra lời mời...");
  const [isReady, setIsReady] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const invitationError = searchParams.get("error");

    if (invitationError === "invalid-invitation") {
      setMessage(
        "Liên kết đăng ký không hợp lệ, đã hết hạn hoặc đã được sử dụng.",
      );
      return;
    }

    const supabase = createClient();
    let isMounted = true;

    async function verifySession() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!isMounted) {
        return;
      }

      if (error || !user) {
        setMessage(
          "Không tìm thấy phiên đăng ký hợp lệ. Vui lòng đăng ký lại.",
        );
        return;
      }

      setMessage("");
      setIsReady(true);
    }

    verifySession();

    return () => {
      isMounted = false;
    };
  }, [searchParams]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password.length < 8) {
      setMessage("Mật khẩu phải có ít nhất 8 ký tự.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Hai mật khẩu không trùng khớp.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    const supabase = createClient();

    const { error: passwordError } = await supabase.auth.updateUser({
      password,
    });

    if (passwordError) {
      console.error("Password update failed:", passwordError);
      setMessage("Không thể cập nhật mật khẩu. Vui lòng thử lại.");
      setIsSubmitting(false);
      return;
    }

    const { error: onboardingError } = await supabase.rpc(
      "complete_onboarding",
    );

    if (onboardingError) {
      console.error("Onboarding update failed:", onboardingError);
      setMessage(
        "Mật khẩu đã được cập nhật nhưng không thể hoàn tất hồ sơ.",
      );
      setIsSubmitting(false);
      return;
    }

    await supabase.auth.signOut();

    router.replace("/login?success=account-completed");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <section className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-gray-900">
          Thiết lập mật khẩu
        </h1>

        <p className="mt-2 text-sm text-gray-600">
          Tạo mật khẩu để hoàn tất tài khoản của bạn.
        </p>

        {message && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {message}
          </div>
        )}

        {isReady ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-gray-900"
              >
                Mật khẩu mới
              </label>

              <input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black focus:ring-1 focus:ring-black"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-gray-900"
              >
                Xác nhận mật khẩu
              </label>

              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-black focus:ring-1 focus:ring-black"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-black px-4 py-3 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Đang hoàn tất..."
                : "Hoàn tất tài khoản"}
            </button>
          </form>
        ) : (
          <Link
            href="/register"
            className="mt-6 block text-center text-sm font-medium text-black underline-offset-4 hover:underline"
          >
            Quay lại đăng ký
          </Link>
        )}
      </section>
    </main>
  );
}