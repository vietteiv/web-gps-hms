import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hệ thống chấm công GPS",
  description: "Hệ thống quản lý chấm công bằng GPS và selfie.",
};

type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function RootLayout({
  children,
}: RootLayoutProps) {
  return (
    <html lang="vi">
      <body>
        <header>
          <h1>Hệ thống chấm công GPS</h1>
        </header>

        {children}

        <footer>
          <p>&copy; 2026 WMS</p>
        </footer>
      </body>
    </html>
  );
}