import Link from "next/link";
import { registerEmployee } from "./actions";
import { redirectAuthenticatedUser } from "@/lib/supabase/auth";

type RegisterPageProps = {
    searchParams: Promise<{
        error?: string;
        success?: string;
    }>;
};

const errorMessages: Record<string, string> = {
    "missing-fields": "Vui lòng nhập đầy đủ họ tên, số điện thoại và email.",
    "invalid-email": "Địa chỉ email không hợp lệ.",
    "invalid-phone": "Số điện thoại không hợp lệ.",
    "email-already-exists": "Email này đã được sử dụng.",
    "user-limit-reached":
        "Hệ thống đã đạt giới hạn số lượng tài khoản cho phép.",
    "email-rate-limit":
        "Bạn đã gửi yêu cầu quá nhanh. Vui lòng chờ một lúc rồi thử lại.",
    "registration-failed":
        "Không thể gửi email đăng ký. Vui lòng thử lại sau.",
};

const successMessages: Record<string, string> = {
    "invitation-sent":
        "Đăng ký thành công. Hãy kiểm tra email để thiết lập mật khẩu.",
};

export default async function RegisterPage({
    searchParams,
}: RegisterPageProps) {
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
                        Đăng ký tài khoản
                    </h1>

                    <p className="mt-2 text-sm text-gray-600">
                        Nhập thông tin của bạn. Hệ thống sẽ gửi email để bạn thiết lập
                        mật khẩu.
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

                <form action={registerEmployee} className="space-y-5">
                    <div>
                        <label
                            htmlFor="fullName"
                            className="mb-2 block text-sm font-medium text-gray-900"
                        >
                            Họ và tên <span className="text-red-600">*</span>
                        </label>

                        <input
                            id="fullName"
                            name="fullName"
                            type="text"
                            autoComplete="name"
                            required
                            minLength={2}
                            maxLength={100}
                            placeholder="Nguyễn Văn An"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-black focus:ring-1 focus:ring-black"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="email"
                            className="mb-2 block text-sm font-medium text-gray-900"
                        >
                            Email <span className="text-red-600">*</span>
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
                            htmlFor="phone"
                            className="mb-2 block text-sm font-medium text-gray-900"
                        >
                            Số điện thoại
                        </label>

                        <input
                            id="phone"
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            minLength={7}
                            maxLength={20}
                            placeholder="+1 607 555 1234"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-black focus:ring-1 focus:ring-black"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full rounded-lg bg-black px-4 py-3 font-medium text-white transition hover:bg-gray-800"
                    >
                        Gửi email đăng ký
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-600">
                    Đã có tài khoản?{" "}
                    <Link
                        href="/login"
                        className="font-medium text-black underline-offset-4 hover:underline"
                    >
                        Đăng nhập
                    </Link>
                </p>
            </section>
        </main>
    );
}