"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setMessage("");
    setIsSubmitting(true);

    const supabase = createClient();

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (error) {
      setMessage(error.message);
      setIsSubmitting(false);
      return;
    }

    const userId = data.user?.id;

    if (!userId) {
      setMessage("Không tìm thấy thông tin user.");
      setIsSubmitting(false);
      return;
    }

    const { data: profile, error: profileError } =
      await supabase
        .from("users")
        .select("full_name, role, is_active")
        .eq("id", userId)
        .single();

    if (profileError) {
      setMessage(profileError.message);
      setIsSubmitting(false);
      return;
    }

    if (!profile.is_active) {
      await supabase.auth.signOut();

      setMessage("Tài khoản đã bị vô hiệu hóa.");
      setIsSubmitting(false);
      return;
    }

    setMessage(
      `Đăng nhập thành công: ${profile.full_name} — ${profile.role}`,
    );

    setIsSubmitting(false);
  }

  return (
    <main>
      <section aria-labelledby="login-title">
        <header>
          <h2 id="login-title">Đăng nhập Admin</h2>

          <p>
            Kiểm tra Supabase Auth và quyền Admin.
          </p>
        </header>

        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email">Email</label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
            />
          </div>

          <div>
            <label htmlFor="password">Password</label>

            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Đang đăng nhập..."
              : "Đăng nhập"}
          </button>
        </form>

        {message && (
          <p role="status">
            {message}
          </p>
        )}
      </section>
    </main>
  );
}