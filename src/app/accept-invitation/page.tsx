import Link from "next/link";

type AcceptInvitationPageProps = {
  searchParams: Promise<{
    token_hash?: string;
    type?: string;
  }>;
};

export default async function AcceptInvitationPage({
  searchParams,
}: AcceptInvitationPageProps) {
  const params = await searchParams;

  const tokenHash = params.token_hash;
  const type = params.type;

  const isValidInvitation =
    Boolean(tokenHash) && type === "invite";

  const confirmUrl = isValidInvitation
    ? `/auth/confirm?token_hash=${encodeURIComponent(
        tokenHash!,
      )}&type=invite&next=/set-password`
    : "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <section className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        {isValidInvitation ? (
          <>
            <h1 className="text-3xl font-bold text-gray-900">
              Xác nhận đăng ký
            </h1>

            <p className="mt-3 text-gray-600">
              Email của bạn đã được dùng để đăng ký tài khoản GPS Attendance
              System.
            </p>

            <p className="mt-2 text-gray-600">
              Nhấn nút bên dưới để xác nhận email và tiếp tục thiết lập mật
              khẩu.
            </p>

            <Link
              href={confirmUrl}
              className="mt-8 block w-full rounded-lg bg-black px-4 py-3 text-center font-medium text-white transition hover:bg-gray-800"
            >
              Tiếp tục thiết lập tài khoản
            </Link>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-bold text-gray-900">
              Liên kết không hợp lệ
            </h1>

            <p className="mt-3 text-gray-600">
              Liên kết đăng ký bị thiếu thông tin hoặc không đúng định dạng.
            </p>

            <Link
              href="/register"
              className="mt-8 block w-full rounded-lg bg-black px-4 py-3 text-center font-medium text-white transition hover:bg-gray-800"
            >
              Quay lại đăng ký
            </Link>
          </>
        )}
      </section>
    </main>
  );
}