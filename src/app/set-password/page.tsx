import { Suspense } from "react";

import SetPasswordForm from "./set-password-form";

function SetPasswordLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <section className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-gray-900">
          Thiết lập mật khẩu
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          Đang kiểm tra lời mời...
        </p>
      </section>
    </main>
  );
}

export default function SetPasswordPage() {
  return (
    <Suspense fallback={<SetPasswordLoading />}>
      <SetPasswordForm />
    </Suspense>
  );
}