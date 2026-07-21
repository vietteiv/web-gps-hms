import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
    const supabaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if(!supabaseURL) {
        throw new Error(
            "Missing environment variable: NEXT_PUBLIC_SUPABASE_URL",
        );
    }
    if(!supabasePublishableKey) {
        throw new Error(
            "Missing environment variable: NEXT_PUBLIC_SUPABASE_URL",
        )
    }

    return createBrowserClient(
        supabaseURL,
        supabasePublishableKey
    );
}