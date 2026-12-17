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
            {
                success: false,
                message: "Method not allowed"
            },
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
            return Response.json(
                {
                    success: false,
                    message: "Invalid invitation link"
                },
                {
                    status: 400,
                    headers: corsHeaders
                }
            );
        }

        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        const { data, error } = await supabase.rpc(
            "activate_invitation",
            {
                p_token: token
            }
        );

        if (error) {
            return Response.json(
                {
                    success: false,
                    message: "Invalid or expired invitation"
                },
                {
                    status: 400,
                    headers: corsHeaders
                }
            );
        }

        return Response.json(
            {
                success: true,
                status: data,
                message: "Happiness journey activated!"
            },
            {
                headers: corsHeaders
            }
        );

    } catch (error) {

        console.error("Activation request failed");

        return Response.json(
            {
                success: false,
                message: "Something went wrong"
            },
            {
                status: 500,
                headers: corsHeaders
            }
        );
    }
});