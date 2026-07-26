import { createClient } from "@/lib/supabase/server";

export default async function SupabaseTestPage() {
  const supabase = await createClient();

  const { error } = await supabase.auth.getUser();

  const isConnected =
    !error || error.message.toLowerCase().includes("session");

  return (
    <main>
      <section aria-labelledby="supabase-test-title">
        <h2 id="supabase-test-title">
          Kiểm tra kết nối Supabase
        </h2>

        {isConnected ? (
          <p>
            Next.js đã kết nối được với Supabase.
          </p>
        ) : (
          <div>
            <p>Không thể kết nối với Supabase.</p>
            <p>{error.message}</p>
          </div>
        )}
      </section>
    </main>
  );
}