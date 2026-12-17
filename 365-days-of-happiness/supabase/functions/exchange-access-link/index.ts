import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {

    if (req.method === "OPTIONS") {
        return new Response("ok", {
            headers: corsHeaders
        });
    }

    if (req.method !== "POST") {
        return Response.json(
            { success: false },
            {
                status: 405,
                headers: corsHeaders
            }
        );
    }

    try {

        const { token } = await req.json();

        if (
            typeof token !== "string" ||
            !/^[a-f0-9]{64}$/.test(token)
        ) {
            throw new Error("Invalid link");
        }

        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
            {
                auth: {
                    persistSession: false,
                    autoRefreshToken: false
                }
            }
        );

        // Generate SHA-256 hash.

        const hashBuffer = await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(token)
        );

        const tokenHash = Array.from(
            new Uint8Array(hashBuffer)
        )
            .map((byte) =>
                byte.toString(16).padStart(2, "0")
            )
            .join("");


        // Validate access link.

        const { data: link, error: linkError } =
            await supabase
                .from("access_links")
                .select("*")
                .eq("token_hash", tokenHash)
                .is("revoked_at", null)
                .gt("expires_at", new Date().toISOString())
                .single();

        if (linkError || !link) {
            throw new Error("Invalid or expired link");
        }


        // Retrieve the intended recipient.

        const { data: profile, error: profileError } =
            await supabase
                .from("profiles")
                .select("id, email, is_activated")
                .eq("id", link.user_id)
                .single();

        if (profileError || !profile?.is_activated) {
            throw new Error("Journey not activated");
        }


        // Generate a passwordless authentication token.
        // This does not send another email.

        const { data, error } =
            await supabase.auth.admin.generateLink({
                type: "magiclink",
                email: profile.email
            });

        if (
            error ||
            !data?.properties?.hashed_token ||
            data.user?.id !== profile.id
        ) {
            throw new Error("Unable to establish access");
        }


        return Response.json(
            {
                success: true,
                tokenHash: data.properties.hashed_token,
                quoteId: link.quote_id,
                linkType: link.link_type
            },
            {
                headers: {
                    ...corsHeaders,
                    "Cache-Control": "no-store"
                }
            }
        );

    } catch (error) {

        return Response.json(
            {
                success: false,
                message: "Invalid or expired access link"
            },
            {
                status: 400,
                headers: corsHeaders
            }
        );
    }
});